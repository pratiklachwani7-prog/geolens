import { openTask } from '../task-navigation';
import { test, expect } from '@playwright/test';
import { initialWorkspace } from '../../src/domain/workspace';
import { mkdirSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
function artifact(name: string) {
  const project = test.info().project.name;
  const folder = `../docs/evidence/v211/regression/multilayer${['firefox', 'webkit'].includes(project) ? '/' + project : ''}`;
  mkdirSync(folder, { recursive: true });
  return `${folder}/${name}`;
}

test.beforeEach(async ({ context }) => {
  await context.route('**/*', (r) =>
    ['127.0.0.1', 'localhost'].includes(new URL(r.request().url()).hostname)
      ? r.continue()
      : r.abort('blockedbyclient'),
  );
});
function fixture() {
  const w = initialWorkspace();
  w.settings.theme = 'grid';
  w.places = [
    ['a', 72, 23],
    ['b', 73, 23],
    ['c', 72.5, 24],
    ['d', 74, 23.5],
  ].map(([id, lon, lat], i) => ({
    id: String(id),
    name: String(id),
    lat: Number(lat),
    lon: Number(lon),
    kind: 'custom',
    admin: '',
    countryCode: '',
    custom: true,
    sequence: i,
  }));
  w.groups = [
    {
      id: 'A',
      name: 'Blue',
      color: '#2255aa',
      visible: true,
      pointIds: ['a', 'b', 'c'],
      mode: 'shape',
    },
    {
      id: 'B',
      name: 'Coral',
      color: '#dd6655',
      visible: true,
      pointIds: ['c', 'd'],
      mode: 'path',
    },
  ];
  w.groupSchemaVersion = 2;
  return w;
}
test('independent shapes/colors, shared markers, updates, ordering, hide and recovery survive reload', async ({
  page,
}) => {
  await page.addInitScript((w) => {
    if (!localStorage.getItem('geolens.workspace.v1'))
      localStorage.setItem('geolens.workspace.v1', JSON.stringify(w));
  }, fixture());
  await page.goto('/#layers');
  await expect(page.locator('.geolens-marker')).toHaveCount(4);
  await expect(page.locator('path[stroke="#2255aa"]')).toHaveCount(3);
  await expect(page.locator('path[stroke="#dd6655"]')).toHaveCount(1);
  await expect(
    page.locator(
      '.geolens-marker[aria-label*="Blue #3"][aria-label*="Coral #1"]',
    ),
  ).toHaveCount(1);
  await page
    .getByRole('button', { name: 'Select group Blue', exact: true })
    .click();
  await page
    .getByRole('combobox', { name: 'Mode for Blue', exact: true })
    .selectOption('hull');
  await page.getByLabel('Color for Blue', { exact: true }).fill('#147d70');
  await expect(page.locator('path[stroke="#147d70"]')).toHaveCount(3);
  await expect(page.locator('path[stroke="#dd6655"]')).toHaveCount(1);
  await page.getByRole('checkbox', { name: /Blue.*3 places/ }).uncheck();
  await expect(page.locator('.geolens-marker')).toHaveCount(2);
  await expect(page.locator('path[stroke="#147d70"]')).toHaveCount(0);
  await page.getByRole('checkbox', { name: /Blue.*3 places/ }).check();
  await page
    .getByRole('button', { name: 'Ungroup & remove Blue', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Confirm group removal', exact: true })
    .click();
  await expect(page.locator('.geolens-marker')).toHaveCount(4);
  await page
    .getByRole('button', { name: 'Recover removed group', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Select group Coral', exact: true })
    .click();
  await page
    .getByText('Coral ordered members and measurements', { exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Move d up in Coral', exact: true })
    .click();
  await expect(
    page.locator('.geolens-marker[aria-label*="Coral #1"]'),
  ).toHaveAttribute('aria-label', /d/);
  // The seed only runs when storage is empty; reload verifies saved state.
  await page.reload();
  await expect(page.locator('path[stroke="#147d70"]')).toHaveCount(3);
  await openTask(page, 'Workspace');
  await expect(page.locator('.map-canvas')).toHaveCount(1);
  mkdirSync('../docs/evidence/v211/regression/multilayer', { recursive: true });
  await page.screenshot({
    path: artifact('groups-desktop.png'),
  });
});
test('bulk assignment, direct-add group, saved snapshots and collection downloads work through controls', async ({
  page,
}) => {
  await page.goto('/#home');
  await page
    .getByRole('button', { name: 'Try five Indian cities', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Select locations for grouping', exact: true })
    .click();
  await page
    .getByRole('checkbox', {
      name: 'Select Ahmedabad for grouping',
      exact: true,
    })
    .check();
  await page
    .getByRole('checkbox', { name: 'Select Surat for grouping', exact: true })
    .check();
  await page.getByRole('button', { name: 'Create group', exact: true }).click();
  await page.getByLabel('Selected group name', { exact: true }).fill('Gujarat');
  await page
    .getByRole('button', { name: 'Create group with 2 places', exact: true })
    .click();
  await openTask(page, 'Search');
  await page
    .getByRole('combobox', { name: 'New locations group', exact: true })
    .selectOption({ label: 'Gujarat' });
  await page.getByRole('button', { name: 'Coordinates', exact: true }).click();
  await page.getByLabel('Point name').fill('Shop');
  await page.getByLabel('Latitude', { exact: true }).fill('23.1');
  await page.getByLabel('Longitude', { exact: true }).fill('72.6');
  await page.getByRole('button', { name: 'Add point', exact: true }).click();
  await openTask(page, 'Saved');
  await page
    .getByRole('group', { name: 'Library section', exact: true })
    .getByRole('button', { name: 'Groups', exact: true })
    .click();
  await page.getByText('Reusable saved groups', { exact: true }).click();
  await page
    .getByRole('button', { name: 'Save individual group', exact: true })
    .click();
  await expect(
    page
      .getByRole('combobox', { name: 'Saved group', exact: true })
      .locator('option'),
  ).toHaveCount(2);
  const download = page.waitForEvent('download');
  await page
    .getByRole('group', { name: 'Library section', exact: true })
    .getByRole('button', { name: 'Files', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Export complete collection', exact: true })
    .click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('geolens-collection.json');
  const path = (await file.path())!;
  const collection = JSON.parse(await readFile(path, 'utf-8'));
  expect(collection.library.savedGroups[0].workspace.places).toHaveLength(3);
  await page
    .getByRole('group', { name: 'Library section', exact: true })
    .getByRole('button', { name: 'Groups', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Add saved group to workspace', exact: true })
    .click();
  await expect(page).toHaveURL(/#map$/);
  await expect(page.locator('.geolens-marker')).toHaveCount(6);
  await expect(page.locator('.map-canvas')).toHaveCount(1);
  await openTask(page, 'Saved');
  await page
    .getByRole('group', { name: 'Library section', exact: true })
    .getByRole('button', { name: 'Files', exact: true })
    .click();
  await page
    .getByRole('combobox', { name: 'Import file format', exact: true })
    .selectOption('collection');
  await page
    .getByLabel('Import workspace or locations', { exact: true })
    .setInputFiles(path);
  await page
    .getByRole('button', {
      name: 'Confirm collection replacement',
      exact: true,
    })
    .click();
  await expect(page).toHaveURL(/#map$/);
  await expect(page.locator('.geolens-marker')).toHaveCount(6);
  const restored = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('geolens.workspace.v1')!),
  );
  expect(restored.groups).toHaveLength(1);
  expect(
    await page.evaluate(() =>
      localStorage.getItem('geolens.library.v1.previous-import'),
    ),
  ).not.toBeNull();
});
test('every group mode and style acts independently without a global cross-group path', async ({
  page,
}) => {
  const w = fixture();
  w.groups![0].pointIds = ['a', 'b', 'c', 'd'];
  w.groups![0].mode = 'all';
  await page.addInitScript(
    (w) => localStorage.setItem('geolens.workspace.v1', JSON.stringify(w)),
    w,
  );
  await page.goto('/#layers');
  await expect(page.locator('path[stroke="#2255aa"]')).toHaveCount(6);
  await expect(page.locator('path[stroke="#dd6655"]')).toHaveCount(1);
  await page
    .getByRole('button', { name: 'Select group Blue', exact: true })
    .click();
  const mode = page.getByRole('combobox', {
    name: 'Mode for Blue',
    exact: true,
  });
  for (const [value, count] of [
    ['markers', 0],
    ['path', 3],
    ['shape', 4],
    ['hull', 4],
  ] as const) {
    await mode.selectOption(value);
    await expect(page.locator('path[stroke="#2255aa"]')).toHaveCount(count);
    await expect(page.locator('path[stroke="#dd6655"]')).toHaveCount(1);
  }
  await page
    .getByRole('combobox', { name: 'Line style for Blue', exact: true })
    .selectOption('dashed');
  await expect(page.locator('path[stroke="#2255aa"]').first()).toHaveAttribute(
    'stroke-dasharray',
    '8 6',
  );
  await page
    .getByRole('spinbutton', { name: 'Line width for Blue', exact: true })
    .fill('6');
  await expect(page.locator('path[stroke="#2255aa"]').first()).toHaveAttribute(
    'stroke-width',
    '6',
  );
});
test('functional group controls fit a narrow screen and provide contextual comparison', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const w = fixture();
  w.groups![1].pointIds = ['b', 'c', 'd'];
  w.groups![1].mode = 'shape';
  await page.addInitScript((w) => {
    if (!localStorage.getItem('geolens.workspace.v1'))
      localStorage.setItem('geolens.workspace.v1', JSON.stringify(w));
  }, w);
  await page.goto('/#layers');
  await openTask(page, 'Settings');
  await page.getByLabel('App theme').selectOption('dark');
  await openTask(page, 'Layers');
  await page
    .getByRole('button', { name: 'Compare groups', exact: true })
    .click();
  await page
    .getByRole('checkbox', { name: 'Compare group Blue', exact: true })
    .check();
  await page
    .getByRole('checkbox', { name: 'Compare group Coral', exact: true })
    .check();
  await page
    .getByRole('button', { name: 'Compare selected groups', exact: true })
    .click();
  await expect(
    page.getByRole('status').filter({ hasText: /Blue ↔ Coral/ }),
  ).toContainText('closest');
  await expect(page.locator('.comparison-result')).toContainText(
    /projected intersection [\d.]+ km²/,
  );
  expect(
    await page
      .locator('.comparison-result')
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  ).toBe(true);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  mkdirSync('../docs/evidence/v211/regression/multilayer', { recursive: true });
  await page.screenshot({
    path: artifact('groups-phone-dark.png'),
  });
});
test('representative1000point20group workload keeps unrelated geometry and markers stable', async ({
  page,
  browser,
}) => {
  test.setTimeout(90000);
  const w = initialWorkspace();
  w.settings.theme = 'grid';
  w.groupSchemaVersion = 2;
  w.places = Array.from({ length: 1000 }, (_, i) => {
    const cluster = Math.floor(i / 50),
      angle = ((i % 50) * Math.PI) / 25;
    return {
      id: `p${i}`,
      name: `Fixture point ${i}`,
      lat: 20 + cluster * 0.2 + 0.05 * Math.sin(angle),
      lon: 70 + cluster * 0.2 + 0.05 * Math.cos(angle),
      kind: 'custom',
      admin: 'Synthetic performance fixture',
      countryCode: '',
      custom: true,
      sequence: i,
    };
  });
  w.groups = Array.from({ length: 20 }, (_, i) => ({
    id: `g${i}`,
    name: `Group ${i}`,
    color: i === 0 ? '#2255aa' : i === 1 ? '#dd6655' : '#7755bb',
    visible: true,
    mode: i % 2 ? ('path' as const) : ('hull' as const),
    pointIds: [
      ...w.places.slice(i * 50, i * 50 + 50).map((p) => p.id),
      `p${((i + 1) * 50) % 1000}`,
    ],
  }));
  await page.addInitScript(
    (w) => localStorage.setItem('geolens.workspace.v1', JSON.stringify(w)),
    w,
  );
  const start = performance.now();
  await page.goto('/#layers');
  await expect(page.locator('.geolens-marker')).toHaveCount(1000);
  const restoreMs = performance.now() - start;
  await page
    .getByRole('button', { name: 'Select group Group 0', exact: true })
    .click();
  const untouched = await page
    .locator('path[stroke="#dd6655"]')
    .first()
    .elementHandle();
  const pin = await page.locator('.geolens-marker').first().elementHandle();
  const editStart = performance.now();
  await page.getByLabel('Color for Group 0', { exact: true }).fill('#147d70');
  await expect(page.locator('path[stroke="#147d70"]').first()).toBeAttached();
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );
  const colorMs = performance.now() - editStart;
  expect(await untouched!.evaluate((el) => el.isConnected)).toBe(true);
  expect(await pin!.evaluate((el) => el.isConnected)).toBe(true);
  const hideStart = performance.now();
  await page.getByRole('checkbox', { name: /Group 0 · 51 places/ }).uncheck();
  await expect(page.locator('.geolens-marker')).toHaveCount(951);
  const hideMs = performance.now() - hideStart;
  await page.getByRole('checkbox', { name: /Group 0 · 51 places/ }).check();
  await expect(page.locator('.geolens-marker')).toHaveCount(1000);
  mkdirSync('../docs/evidence/v211/regression/multilayer', { recursive: true });
  writeFileSync(
    artifact('group-performance.json'),
    JSON.stringify(
      {
        method:
          'Single local production-browser fixture run, includes automation/layout overhead; not physical-device or field metrics',
        browser: browser.version(),
        locations: 1000,
        groups: 20,
        memberships: 1020,
        restoreMs,
        colorMs,
        hideMs,
        unrelatedGeometryRetained: true,
        markerIdentityRetained: true,
      },
      null,
      2,
    ),
  );
  expect(restoreMs).toBeLessThan(10000);
  expect(colorMs).toBeLessThan(5000);
});

test.use({ serviceWorkers: 'block' });
