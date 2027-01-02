import { test, expect, type BrowserContext, type Page } from '@playwright/test';
import saved from '../fixtures/saved-maps.json' with { type: 'json' };
import { openTask } from '../task-navigation';

test.use({ serviceWorkers: 'block' });
const KEY = 'geolens.workspace.v1';

async function offline(context: BrowserContext) {
  await context.route('**/*', (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1'
      ? route.continue()
      : route.abort('blockedbyclient'),
  );
}
async function seed(page: Page, map: unknown) {
  await page.addInitScript(
    ([key, raw]) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, raw);
    },
    [KEY, JSON.stringify(map)],
  );
}
const stored = (page: Page) =>
  page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), KEY);
/** Group lines are SVG; ungrouped lines are painted on a canvas. Count both. */
const drawn = (page: Page) =>
  page.locator('.leaflet-overlay-pane').evaluate((pane) => {
    let total = pane.querySelectorAll('path:not([d="M0 0"])').length;
    for (const canvas of pane.querySelectorAll('canvas')) {
      if (!canvas.width || !canvas.height) continue;
      const pixels = canvas
        .getContext('2d')!
        .getImageData(0, 0, canvas.width, canvas.height).data;
      for (let i = 3; i < pixels.length; i += 4) if (pixels[i]) total++;
    }
    return total;
  });
const paths = (page: Page) =>
  page
    .locator('.leaflet-overlay-pane svg path[stroke="#2b3a9e"]')
    .evaluateAll(
      (all) =>
        all.filter((p) => (p.getAttribute('d') ?? '').includes('L')).length,
    );
async function deleteGroup(page: Page, name: string) {
  await openTask(page, 'Layers');
  await page
    .getByRole('button', { name: new RegExp(`^Select group ${name} `) })
    .click();
  await page
    .getByRole('button', { name: `Ungroup & remove ${name}`, exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Confirm group removal', exact: true })
    .click();
}

for (const [label, map] of [
  ['a map saved before ordered groups', saved.legacy],
  ['a map saved by the published version', saved.main],
] as const)
  test(`${label} deletes its groups and keeps them deleted after reload`, async ({
    page,
    context,
  }) => {
    await offline(context);
    await seed(page, map);
    await page.goto('/');
    await expect(page.locator('.geolens-marker')).toHaveCount(4);
    await deleteGroup(page, 'West');
    await expect
      .poll(async () =>
        (await stored(page)).groups.map((g: { id: string }) => g.id),
      )
      .toEqual(['east']);
    await expect.poll(() => paths(page)).toBe(0);
    await page.reload();
    await expect(page.locator('.geolens-marker')).toHaveCount(4);
    await expect.poll(() => paths(page)).toBe(0);
    expect((await stored(page)).groups).toHaveLength(1);
  });

test('deleting every group leaves no outline behind when the map-wide mode is a shape', async ({
  page,
  context,
}) => {
  await offline(context);
  const map = structuredClone(saved.legacy);
  map.settings.mode = 'shape';
  await seed(page, map);
  await page.goto('/');
  await expect.poll(() => drawn(page)).toBeGreaterThan(0);
  await deleteGroup(page, 'West');
  await deleteGroup(page, 'East');
  await expect(page.locator('.geolens-marker')).toHaveCount(4);
  await expect.poll(() => drawn(page)).toBe(0);
  await page.reload();
  await expect(page.locator('.geolens-marker')).toHaveCount(4);
  await expect.poll(() => drawn(page)).toBe(0);
});

test('creating and deleting groups repeatedly, with a removed place, leaves nothing behind', async ({
  page,
  context,
}) => {
  await offline(context);
  await seed(page, { ...structuredClone(saved.main), groups: [] });
  await page.goto('/');
  for (let round = 1; round <= 4; round++) {
    await openTask(page, 'Workspace');
    await page
      .getByRole('button', { name: 'Select locations for grouping' })
      .click();
    for (const city of ['Vadodara', 'Surat', 'Dahod'])
      await page
        .getByRole('checkbox', {
          name: `Select ${city} for grouping`,
          exact: true,
        })
        .check();
    await page
      .getByRole('button', { name: 'Create group', exact: true })
      .click();
    await page
      .getByLabel('Selected group name', { exact: true })
      .fill(`Round ${round}`);
    await page
      .getByRole('button', { name: 'Create group with 3 places', exact: true })
      .click();
    await expect.poll(async () => (await stored(page)).groups.length).toBe(1);
    if (round === 2) await page.reload();
    await deleteGroup(page, `Round ${round}`);
    await expect.poll(async () => (await stored(page)).groups.length).toBe(0);
  }
  const final = await stored(page);
  expect(final.places).toHaveLength(4);
  expect(final.places.every((p: { groupId?: string }) => !p.groupId)).toBe(
    true,
  );
  await page.reload();
  await expect(page.locator('.geolens-marker')).toHaveCount(4);
  await expect.poll(() => drawn(page)).toBe(0);
});

test('a group deleted in one tab does not return from another open tab', async ({
  page,
  context,
}) => {
  await offline(context);
  await seed(page, saved.main);
  await page.goto('/');
  const older = await context.newPage();
  await older.goto('/');
  await expect.poll(() => paths(older)).toBeGreaterThan(0);
  await deleteGroup(page, 'West');
  await expect.poll(() => paths(older)).toBe(0);
  await older.getByRole('button', { name: 'Zoom in', exact: true }).click();
  await older.waitForTimeout(600);
  expect((await stored(older)).groups.map((g: { id: string }) => g.id)).toEqual(
    ['east'],
  );
  await page.reload();
  await expect(page.locator('.geolens-marker')).toHaveCount(4);
  await expect.poll(() => paths(page)).toBe(0);
});

test('an out-of-date reference is removed without losing the map', async ({
  page,
  context,
}) => {
  await offline(context);
  const damaged = structuredClone(saved.main);
  damaged.groups[0].pointIds.push('city:deleted');
  await seed(page, damaged);
  await page.goto('/');
  await expect(page.locator('.geolens-marker')).toHaveCount(4);
  await expect(page.getByRole('alert')).toContainText('out-of-date');
  expect((await stored(page)).groups).toHaveLength(2);
  expect(
    await page.evaluate(
      (key) => localStorage.getItem(`${key}.repair-backup`),
      KEY,
    ),
  ).toBe(JSON.stringify(damaged));
});

test('saving in an older tab keeps maps saved from another tab', async ({
  page,
  context,
}) => {
  await offline(context);
  await seed(page, saved.main);
  await page.goto('/');
  const older = await context.newPage();
  await older.goto('/');
  await openTask(page, 'Saved');
  await page.getByRole('button', { name: 'Save current workspace' }).click();
  await page.evaluate(() => {
    // The same change another tab makes when it saves a second map.
    const library = JSON.parse(localStorage.getItem('geolens.library.v1')!);
    library.entries.push({
      ...library.entries[0],
      id: 'second',
      name: 'Second map',
    });
    localStorage.setItem('geolens.library.v1', JSON.stringify(library));
  });
  await openTask(older, 'Saved');
  await older.getByRole('button', { name: 'Save current workspace' }).click();
  const names = await older.evaluate(() =>
    JSON.parse(localStorage.getItem('geolens.library.v1')!).entries.map(
      (e: { name: string }) => e.name,
    ),
  );
  expect(names).toContain('Second map');
});
