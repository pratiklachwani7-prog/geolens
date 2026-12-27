import { test, expect, type Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { initialWorkspace } from '../../src/domain/workspace';
import { openTask } from '../task-navigation';

test.use({ serviceWorkers: 'block' });
const cities: Record<string, [number, number]> = {
  Dahod: [74.25, 22.83],
  Godhra: [73.62, 22.78],
  Ahmedabad: [72.58, 23.02],
  Surat: [72.83, 21.17],
  Vadodara: [73.18, 22.3],
  Patan: [72.13, 23.85],
};
test.beforeEach(async ({ page, context }) => {
  await page.clock.install();
  const w = initialWorkspace();
  w.settings.theme = 'grid';
  w.settings.mode = 'markers';
  await page.addInitScript((w) => {
    if (!localStorage.getItem('geolens.workspace.v1'))
      localStorage.setItem('geolens.workspace.v1', JSON.stringify(w));
    localStorage.setItem(
      'geolens.preferences.v1',
      JSON.stringify({ theme: 'light', units: 'km' }),
    );
  }, w);
  await context.route('**/*', (route) => {
    const u = new URL(route.request().url());
    if (u.hostname === '127.0.0.1') return route.continue();
    if (u.hostname !== 'photon.komoot.io')
      return route.abort('blockedbyclient');
    const name = u.searchParams.get('q') ?? '';
    const coords = cities[name];
    return route.fulfill({
      json: {
        type: 'FeatureCollection',
        features: coords
          ? [
              {
                type: 'Feature',
                geometry: { type: 'Point', coordinates: coords },
                properties: {
                  osm_type: 'N',
                  osm_id: Object.keys(cities).indexOf(name) + 70001,
                  name,
                  osm_value: 'city',
                  state: 'Gujarat',
                  country: 'India',
                  countrycode: 'in',
                },
              },
            ]
          : [],
      },
    });
  });
});
async function state(page: Page) {
  return page.evaluate(() =>
    JSON.parse(localStorage.getItem('geolens.workspace.v1')!),
  );
}
async function addCity(page: Page, name: string) {
  await openTask(page, 'Search');
  await page
    .getByRole('group', { name: 'Add locations', exact: true })
    .getByRole('button', { name: 'Search', exact: true })
    .click();
  await page.getByLabel('Search for a place', { exact: true }).fill(name);
  await page.clock.runFor(1400);
  await page
    .locator('.search-panel form')
    .getByRole('button', { name: 'Search', exact: true })
    .click();
  await page.getByRole('button', { name: new RegExp(`^Add ${name},`) }).click();
  await expect(
    page.getByLabel('Search for a place', { exact: true }),
  ).toHaveValue('');
}
async function selectPlaces(page: Page, names: string[]) {
  await openTask(page, 'Workspace');
  const enable = page.getByRole('button', {
    name: 'Select locations for grouping',
    exact: true,
  });
  if (await enable.count()) await enable.click();
  for (const name of names)
    await page
      .getByRole('checkbox', {
        name: `Select ${name} for grouping`,
        exact: true,
      })
      .check();
}
function capturePath(name: string) {
  const folder = `../docs/evidence/v211/corrective/groups/${test.info().project.name || 'chromium'}`;
  mkdirSync(folder, { recursive: true });
  return `${folder}/${name}.png`;
}
async function createGroup(page: Page, name: string, names: string[]) {
  await selectPlaces(page, names);
  await page.getByRole('button', { name: 'Create group', exact: true }).click();
  await page.getByLabel('Selected group name', { exact: true }).fill(name);
  await page
    .getByRole('button', {
      name: `Create group with ${names.length} places`,
      exact: true,
    })
    .click();
}

test('owner A: group deletion reconciles canonical membership, every dependent interface and geometry without refresh', async ({
  page,
}) => {
  await page.goto('/');
  await test.step('add the five owner cities through search and confirmed addition', async () => {
    for (const name of Object.keys(cities).slice(0, 5))
      await addCity(page, name);
  });
  await expect(page.locator('.geolens-marker')).toHaveCount(5);
  await selectPlaces(page, ['Dahod', 'Godhra', 'Ahmedabad']);
  await page.getByRole('button', { name: 'Create group', exact: true }).click();
  await page
    .getByLabel('Selected group name', { exact: true })
    .fill('Western cities');
  await page
    .getByRole('button', { name: 'Create group with 3 places', exact: true })
    .click();
  await selectPlaces(page, ['Surat', 'Vadodara']);
  await page.getByRole('button', { name: 'Add to group', exact: true }).click();
  await page
    .getByRole('combobox', { name: 'Add to group', exact: true })
    .selectOption({ label: 'Western cities' });
  await page
    .getByRole('button', { name: 'Add selected to group', exact: true })
    .click();
  const grouped = await state(page);
  expect(grouped.groups).toHaveLength(1);
  expect(new Set(grouped.groups[0].pointIds)).toEqual(
    new Set(grouped.places.map((p: { id: string }) => p.id)),
  );
  const id = grouped.groups[0].id;
  await openTask(page, 'Measure');
  await page
    .getByRole('combobox', { name: 'Measurement scope', exact: true })
    .selectOption(id);
  await openTask(page, 'Layers');
  await page.getByRole('button', { name: 'Groups', exact: true }).click();
  await page
    .getByRole('button', { name: 'Select group Western cities', exact: true })
    .click();
  await page
    .getByRole('combobox', { name: 'Mode for Western cities', exact: true })
    .selectOption('hull');
  const paths = page.locator(
    `.leaflet-overlay-pane path[stroke="${grouped.groups[0].color}"]`,
  );
  await expect(paths).not.toHaveCount(0);
  const owned = await paths.first().elementHandle();
  const marker = await page.locator('.geolens-marker').first().elementHandle();
  const camera = (await state(page)).camera;
  await page.screenshot({ path: capturePath('owner-a-before-delete') });
  await page
    .getByRole('button', {
      name: 'Ungroup & remove Western cities',
      exact: true,
    })
    .click();
  await page
    .getByRole('button', { name: 'Confirm group removal', exact: true })
    .click();
  await expect(
    page.getByRole('button', {
      name: 'Select group Western cities',
      exact: true,
    }),
  ).toHaveCount(0);
  await expect(
    page.getByLabel('Rename Western cities', { exact: true }),
  ).toHaveCount(0);
  expect((await state(page)).groups).toEqual([]);
  expect((await state(page)).places).toHaveLength(5);
  expect(
    (await state(page)).places.some(
      (p: { groupId?: string }) => p.groupId === id,
    ),
  ).toBe(false);
  expect(await owned!.evaluate((el) => el.isConnected)).toBe(false);
  expect(await marker!.evaluate((el) => el.isConnected)).toBe(true);
  await expect(page.locator('.leaflet-overlay-pane path')).toHaveCount(0);
  await expect(page.locator('.geolens-marker')).toHaveCount(5);
  expect((await state(page)).camera).toEqual(camera);
  await page.getByText('Map layers', { exact: true }).click();
  await expect(
    page
      .getByRole('group', { name: 'Map legend', exact: true })
      .getByRole('checkbox', { name: 'Group Western cities', exact: true }),
  ).toHaveCount(0);
  await page.keyboard.press('Escape');
  await openTask(page, 'Measure');
  await expect(
    page.getByRole('combobox', { name: 'Measurement scope', exact: true }),
  ).toHaveValue('all');
  await expect(
    page
      .getByRole('combobox', { name: 'Measurement scope', exact: true })
      .locator('option'),
  ).toHaveCount(1);
  await openTask(page, 'Search');
  await expect(
    page.getByRole('combobox', { name: 'New locations group', exact: true }),
  ).toHaveCount(0);
  await addCity(page, 'Patan');
  await expect(page.locator('.geolens-marker')).toHaveCount(6);
  expect((await state(page)).groups).toEqual([]);
  await page.reload();
  await expect(page.locator('.geolens-marker')).toHaveCount(6);
  expect((await state(page)).groups).toEqual([]);
  await openTask(page, 'Workspace');
  await page.screenshot({
    path: capturePath('owner-a-after-delete-and-reload'),
  });
});

test('owner B: deleting all groups clears comparison and named-map state before a new group is created', async ({
  page,
}) => {
  await page.goto('/');
  for (const name of Object.keys(cities).slice(0, 5)) await addCity(page, name);
  async function create(name: string, names: string[]) {
    await selectPlaces(page, names);
    await page
      .getByRole('button', { name: 'Create group', exact: true })
      .click();
    await page.getByLabel('Selected group name', { exact: true }).fill(name);
    await page
      .getByRole('button', {
        name: `Create group with ${names.length} places`,
        exact: true,
      })
      .click();
  }
  await create('First group', ['Dahod', 'Godhra', 'Ahmedabad']);
  await create('Second group', ['Ahmedabad', 'Surat', 'Vadodara']);
  const oldIds = (await state(page)).groups.map((g: { id: string }) => g.id);
  await page.getByRole('button', { name: 'Save map', exact: true }).click();
  await openTask(page, 'Measure');
  await page.getByRole('button', { name: 'Groups', exact: true }).click();
  await page.getByLabel('Compare group First group', { exact: true }).check();
  await page.getByLabel('Compare group Second group', { exact: true }).check();
  await page
    .getByRole('button', { name: 'Compare selected groups', exact: true })
    .click();
  await expect(page.locator('.comparison-result')).toContainText('First group');
  for (const name of ['First group', 'Second group']) {
    await openTask(page, 'Layers');
    await page.getByRole('button', { name: 'Groups', exact: true }).click();
    await page
      .getByRole('button', { name: `Select group ${name}`, exact: true })
      .click();
    await page
      .getByRole('button', { name: `Ungroup & remove ${name}`, exact: true })
      .click();
    await page
      .getByRole('button', { name: 'Confirm group removal', exact: true })
      .click();
  }
  expect((await state(page)).groups).toEqual([]);
  await expect(page.locator('.leaflet-overlay-pane path')).toHaveCount(0);
  await expect(page.locator('.geolens-marker')).toHaveCount(5);
  await openTask(page, 'Measure');
  await expect(
    page.getByLabel('Compare group First group', { exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByLabel('Compare group Second group', { exact: true }),
  ).toHaveCount(0);
  await expect(page.locator('.comparison-result')).not.toContainText(
    'First group',
  );
  await openTask(page, 'Saved');
  await page
    .getByRole('button', { name: 'Open workspace', exact: true })
    .click();
  expect((await state(page)).groups).toEqual([]);
  await create('Fresh group', ['Dahod', 'Vadodara']);
  const current = await state(page);
  expect(current.groups).toHaveLength(1);
  expect(oldIds).not.toContain(current.groups[0].id);
  expect(current.groups[0].pointIds).toHaveLength(2);
  await page.getByRole('button', { name: 'Save map', exact: true }).click();
  await page.reload();
  expect((await state(page)).groups.map((g: { id: string }) => g.id)).toEqual([
    current.groups[0].id,
  ]);
  await expect(page.locator('.geolens-marker')).toHaveCount(5);
  await page.screenshot({ path: capturePath('owner-b-delete-all-recreate') });
});

test('deleting a compared group clears its selection before explicit recovery restores the entity', async ({
  page,
}) => {
  const w = initialWorkspace();
  w.settings.theme = 'grid';
  w.settings.mode = 'markers';
  w.groupSchemaVersion = 2;
  w.places = ['Dahod', 'Godhra', 'Ahmedabad'].map((name, i) => ({
    id: `owner:${i}`,
    name,
    lon: cities[name][0],
    lat: cities[name][1],
    kind: 'city',
    admin: 'Owned city fixture',
    countryCode: 'IN',
    custom: false,
    sequence: i,
  }));
  w.groups = [
    {
      id: 'owner:first',
      name: 'First group',
      color: '#2255aa',
      visible: true,
      pointIds: ['owner:0', 'owner:1'],
      mode: 'path',
    },
    {
      id: 'owner:second',
      name: 'Second group',
      color: '#ad394b',
      visible: true,
      pointIds: ['owner:1', 'owner:2'],
      mode: 'path',
    },
  ];
  await page.addInitScript(
    (w) => localStorage.setItem('geolens.workspace.v1', JSON.stringify(w)),
    w,
  );
  await page.goto('/#measure');
  await page
    .getByRole('combobox', { name: 'Measurement scope', exact: true })
    .selectOption('owner:first');
  await page.getByRole('button', { name: 'Groups', exact: true }).click();
  await page.getByLabel('Compare group First group', { exact: true }).check();
  await page.getByLabel('Compare group Second group', { exact: true }).check();
  await openTask(page, 'Layers');
  await page
    .getByRole('button', { name: 'Select group First group', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Ungroup & remove First group', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Confirm group removal', exact: true })
    .click();
  expect((await state(page)).groups.map((g: { id: string }) => g.id)).toEqual([
    'owner:second',
  ]);
  await page
    .getByRole('button', { name: 'Recover removed group', exact: true })
    .click();
  await openTask(page, 'Measure');
  const first = await page
    .getByLabel('Compare group First group', { exact: true })
    .isChecked();
  const second = await page
    .getByLabel('Compare group Second group', { exact: true })
    .isChecked();
  await page.getByRole('button', { name: 'Distances', exact: true }).click();
  const scope = await page
    .getByRole('combobox', { name: 'Measurement scope', exact: true })
    .inputValue();
  await openTask(page, 'Search');
  const entryGroup = await page
    .getByRole('combobox', { name: 'New locations group', exact: true })
    .inputValue();
  expect({ first, second, scope, entryGroup }).toEqual({
    first: false,
    second: true,
    scope: 'all',
    entryGroup: '',
  });
});

test('an empty group opens its inspector on creation and can be deleted without deleting places', async ({
  page,
}) => {
  await page.goto('/#layers');
  await page
    .getByRole('button', { name: 'Create a group', exact: true })
    .click();
  await page.getByLabel('New group name', { exact: true }).fill('Empty group');
  await page.getByRole('button', { name: 'Create group', exact: true }).click();
  await expect(
    page.getByRole('textbox', { name: 'Rename Empty group', exact: true }),
  ).toBeVisible();
  expect((await state(page)).groups).toHaveLength(1);
  expect((await state(page)).groups[0].pointIds).toEqual([]);
  await page
    .getByRole('button', { name: 'Ungroup & remove Empty group', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Confirm group removal', exact: true })
    .click();
  expect((await state(page)).groups).toEqual([]);
  expect((await state(page)).places).toEqual([]);
  await expect(page.locator('.leaflet-overlay-pane path')).toHaveCount(0);
  await expect(
    page.getByRole('textbox', { name: 'Rename Empty group', exact: true }),
  ).toHaveCount(0);
});

test('comparison invalidates descriptive results when a retained group is renamed', async ({
  page,
}) => {
  await page.goto('/');
  for (const name of ['Dahod', 'Godhra', 'Ahmedabad'])
    await addCity(page, name);
  await createGroup(page, 'First group', ['Dahod', 'Godhra']);
  await createGroup(page, 'Second group', ['Godhra', 'Ahmedabad']);
  await openTask(page, 'Measure');
  await page.getByRole('button', { name: 'Groups', exact: true }).click();
  await page.getByLabel('Compare group First group', { exact: true }).check();
  await page.getByLabel('Compare group Second group', { exact: true }).check();
  await page
    .getByRole('button', { name: 'Compare selected groups', exact: true })
    .click();
  await expect(page.locator('.comparison-result')).toContainText('First group');
  await openTask(page, 'Layers');
  await page
    .getByRole('button', { name: 'Select group First group', exact: true })
    .click();
  await page
    .getByRole('textbox', { name: 'Rename First group', exact: true })
    .fill('Renamed group');
  await page.getByRole('button', { name: 'Rename group', exact: true }).click();
  await openTask(page, 'Measure');
  await expect(
    page.getByLabel('Compare group Renamed group', { exact: true }),
  ).toBeChecked();
  await expect(page.locator('.comparison-result')).not.toContainText(
    'First group',
  );
  await expect(page.locator('.comparison-result')).toContainText('Recalculate');
  await page
    .getByRole('button', { name: 'Compare selected groups', exact: true })
    .click();
  await expect(page.locator('.comparison-result')).toContainText(
    'Renamed group',
  );
});

for (const legacy of [true, false]) {
  for (const mode of ['path', 'shape', 'hull', 'all'] as const) {
    test(`${legacy ? 'legacy' : 'ordered'} ${mode}: hide and delete reconcile owned paths without replacing shared markers`, async ({
      page,
    }) => {
      const w = initialWorkspace();
      w.settings.theme = 'grid';
      w.settings.mode = 'markers';
      w.places = [
        [72, 22],
        [73, 22],
        [73, 23],
        [72, 23],
      ].map(([lon, lat], i) => ({
        id: `lifecycle:${i}`,
        name: `Lifecycle ${i}`,
        lon,
        lat,
        kind: 'city',
        admin: 'Owned geometry fixture',
        countryCode: 'IN',
        custom: false,
        sequence: i,
        ...(legacy
          ? { groupId: i < 3 ? 'lifecycle:first' : 'lifecycle:second' }
          : {}),
      }));
      if (!legacy) w.groupSchemaVersion = 2;
      w.groups = [
        {
          id: 'lifecycle:first',
          name: 'First group',
          color: '#2255aa',
          visible: true,
          mode,
          ...(!legacy
            ? { pointIds: ['lifecycle:0', 'lifecycle:1', 'lifecycle:2'] }
            : {}),
        },
        {
          id: 'lifecycle:second',
          name: 'Second group',
          color: '#ad394b',
          visible: true,
          mode: 'path',
          ...(!legacy
            ? { pointIds: ['lifecycle:1', 'lifecycle:2', 'lifecycle:3'] }
            : {}),
        },
      ];
      await page.addInitScript((w) => {
        if (!sessionStorage.getItem('owner-lifecycle-seeded')) {
          localStorage.setItem('geolens.workspace.v1', JSON.stringify(w));
          sessionStorage.setItem('owner-lifecycle-seeded', 'yes');
        }
      }, w);
      await page.goto('/#layers');
      await page.clock.runFor(500);
      const owned = page.locator(
        '.leaflet-overlay-pane path[stroke="#2255aa"]',
      );
      await expect(owned.first()).toBeAttached();
      await expect(owned.first()).toHaveAttribute('d', /L/);
      const oldPath = await owned.first().elementHandle();
      const sharedMarker = await page
        .locator('.geolens-marker')
        .nth(legacy ? 3 : 1)
        .elementHandle();
      await page
        .getByRole('button', { name: 'Select group First group', exact: true })
        .click();
      const visible = page.getByRole('checkbox', {
        name: 'First group · 3 places',
        exact: true,
      });
      await visible.uncheck();
      await expect(owned).toHaveCount(0);
      expect(await oldPath!.evaluate((node) => node.isConnected)).toBe(false);
      await visible.check();
      await expect(owned.first()).toBeAttached();
      await expect(owned.first()).toHaveAttribute('d', /L/);
      await page
        .getByRole('button', {
          name: 'Ungroup & remove First group',
          exact: true,
        })
        .click();
      await page
        .getByRole('button', { name: 'Confirm group removal', exact: true })
        .click();
      await expect(owned).toHaveCount(0);
      const current = await state(page);
      expect(current.groups.map((g: { id: string }) => g.id)).toEqual([
        'lifecycle:second',
      ]);
      expect(current.places).toHaveLength(4);
      expect(
        current.places.every(
          (p: { groupId?: string }) => p.groupId !== 'lifecycle:first',
        ),
      ).toBe(true);
      expect(await sharedMarker!.evaluate((node) => node.isConnected)).toBe(
        true,
      );
      await expect(page.locator('.geolens-marker')).toHaveCount(4);
      await page.reload();
      await expect(
        page.getByRole('button', {
          name: 'Select group Second group',
          exact: true,
        }),
      ).toBeVisible();
      await expect(owned).toHaveCount(0);
      await expect(page.locator('.geolens-marker')).toHaveCount(4);
      expect((await state(page)).groups).toHaveLength(1);
    });
  }
}
