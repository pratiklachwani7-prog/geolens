import { openTask, openMapActions } from '../task-navigation';
import { test, expect, type Page } from '@playwright/test';

async function navigate(page: Page, name: 'New pin' | 'Maps') {
  await openTask(page, name);
}

test.beforeEach(async ({ page }) => {
  // No automated public tile requests: satisfy every tile with a local fixture.
  await page.route('https://tile.openstreetmap.org/**', (r) =>
    r.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><path fill="#e7eee7" d="M0 0h256v256H0z"/><path stroke="#d2ddd2" d="M0 128h256M128 0v256"/></svg>',
    }),
  );
  await page.route('https://photon.komoot.io/**', (r) =>
    r.fulfill({
      json: {
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [72.57, 23.02] },
            properties: {
              osm_type: 'R',
              osm_id: 42,
              name: 'Ahmedabad',
              osm_value: 'city',
              state: 'Gujarat',
              country: 'India',
              countrycode: 'in',
            },
          },
        ],
      },
    }),
  );
});

test('user confirms a place, adds coordinates, selects a mode and restores the workspace', async ({
  page,
}) => {
  await page.goto('/');
  await navigate(page, 'New pin');
  await page.getByLabel('Search for a place').fill('Ahmedabad');
  await page
    .locator('form')
    .getByRole('button', { name: 'Search', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: /Add Ahmedabad/ }),
  ).toBeVisible();
  await page.getByRole('button', { name: /Add Ahmedabad/ }).click();
  await expect(page.getByTestId('location-card')).toHaveCount(1);
  await page.getByRole('button', { name: 'Coordinates', exact: true }).click();
  await page.getByLabel('Point name').fill('Surat');
  await page.getByLabel('Latitude', { exact: true }).fill('21.17');
  await page.getByLabel('Longitude', { exact: true }).fill('72.83');
  await page.getByRole('button', { name: 'Add point', exact: true }).click();
  await expect(page.getByTestId('location-card')).toHaveCount(2);
  await navigate(page, 'Maps');
  await openMapActions(page);
  await page
    .getByLabel('Places outside groups: how they are joined')
    .selectOption('path');
  await page.keyboard.press('Escape');
  await openTask(page, 'Measure');
  await expect(page.getByText('Total distance')).toBeVisible();
  await expect(page.locator('.geolens-marker')).toHaveCount(2);
  await page.reload();
  await navigate(page, 'Maps');
  await expect(page.getByTestId('location-card')).toHaveCount(2);
  await openMapActions(page);
  await expect(
    page.getByLabel('Places outside groups: how they are joined'),
  ).toHaveValue('path');
});

test('saves a new point before immediate navigation', async ({ page }) => {
  await page.goto('/');
  await navigate(page, 'New pin');
  await page.getByRole('button', { name: 'Coordinates', exact: true }).click();
  await page.getByLabel('Point name').fill('Immediate');
  await page.getByLabel('Latitude', { exact: true }).fill('1');
  await page.getByLabel('Longitude', { exact: true }).fill('2');
  await page.getByRole('button', { name: 'Add point', exact: true }).click();
  const saved = await page.evaluate(() =>
    localStorage.getItem('geolens.workspace.v1'),
  );
  expect(JSON.parse(saved ?? '{"places":[]}').places).toHaveLength(1);
  await page.reload();
  await expect(page.getByTestId('location-card')).toHaveCount(1);
});

test.use({ serviceWorkers: 'block' });
