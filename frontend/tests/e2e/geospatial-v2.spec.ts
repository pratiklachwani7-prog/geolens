import { test, expect } from '@playwright/test';
import { openTask } from '../task-navigation';

test.beforeEach(async ({ page }) => {
  await page.route('https://tile.openstreetmap.org/**', (r) =>
    r.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"/>',
    }),
  );
  await page.route('https://photon.komoot.io/**', (r) => r.abort());
});

test('local Indian regions render independently, fit together and retain hidden selections on reload', async ({
  page,
}) => {
  let loads = 0;
  page.on('request', (r) => {
    if (r.url().endsWith('/data/india-adm1.geojson')) loads++;
  });
  await page.goto('/#layers');
  await openTask(page, 'Settings');
  await page.getByText('Map appearance', { exact: true }).click();
  await page
    .getByRole('combobox', { name: 'Basemap', exact: true })
    .selectOption('grid');
  await openTask(page, 'Layers');
  await page.getByRole('button', { name: 'Boundaries', exact: true }).click();
  await page.getByText(/Indian states & union territories/).click();
  await page.getByLabel('Gujarat', { exact: true }).check();
  await page.getByLabel('Maharashtra', { exact: true }).check();
  await page
    .getByRole('button', { name: 'Fit selected regions', exact: true })
    .click();
  await expect(
    page.locator('.leaflet-region-outlines-pane canvas'),
  ).toBeVisible();
  const canvas = page.locator('.leaflet-region-outlines-pane canvas');
  const shown = await canvas.screenshot();
  await page.getByText('Region appearance', { exact: true }).click();
  await page
    .getByLabel('Show Indian region boundaries', { exact: true })
    .uncheck();
  await page.evaluate(
    () =>
      new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
  );
  const hidden = await canvas.screenshot();
  expect(shown.equals(hidden)).toBe(false);
  await page.reload();
  await page.getByRole('button', { name: 'Boundaries', exact: true }).click();
  await page.getByText(/Indian states & union territories/).click();
  await expect(page.getByLabel('Gujarat', { exact: true })).toBeChecked();
  await expect(page.getByLabel('Maharashtra', { exact: true })).toBeChecked();
  await page.getByText('Region appearance', { exact: true }).click();
  await expect(
    page.getByLabel('Show Indian region boundaries', { exact: true }),
  ).not.toBeChecked();
  await page
    .getByLabel('Show Indian region boundaries', { exact: true })
    .check();
  await expect(page.locator('.geolens-marker')).toHaveCount(0);
  expect(loads).toBe(2);
});

test('radius presets persist and map click measurements remain temporary', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Try five Indian cities' }).click();
  await openTask(page, 'Measure');
  await page.getByRole('button', { name: 'Map tools', exact: true }).click();
  await page.getByText('Spatial tools', { exact: true }).click();
  await page
    .getByLabel('Radius center', { exact: true })
    .selectOption('example:Ahmedabad');
  await page
    .getByRole('button', { name: 'Radius 100 km', exact: true })
    .click();
  await page.getByLabel('Show radius circle', { exact: true }).check();
  await expect(page.getByText('100 km radius', { exact: true })).toBeVisible();
  await page.getByLabel('Measure with map clicks', { exact: true }).check();
  const map = page.getByRole('region', {
    name: 'Interactive geographical map',
    exact: true,
  });
  await map.click({ position: { x: 100, y: 130 } });
  await map.click({ position: { x: 160, y: 170 } });
  await expect(
    page.getByRole('list', { name: 'Latest measurement segments' }),
  ).toContainText('Click 1 → 2');
  await page.reload();
  await page.getByRole('button', { name: 'Map tools', exact: true }).click();
  await page.getByText('Spatial tools', { exact: true }).click();
  await expect(page.getByLabel('Radius (km)', { exact: true })).toHaveValue(
    '100',
  );
  await expect(
    page.getByLabel('Show radius circle', { exact: true }),
  ).toBeChecked();
  await expect(
    page.getByLabel('Measure with map clicks', { exact: true }),
  ).not.toBeChecked();
  await expect(
    page.getByRole('list', { name: 'Latest measurement segments' }),
  ).toHaveCount(0);
});

test.use({ serviceWorkers: 'block' });
