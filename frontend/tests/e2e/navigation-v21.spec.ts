import { openTask } from '../task-navigation';
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('https://tile.openstreetmap.org/**', (r) =>
    r.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"/>',
    }),
  );
  await page.route('https://photon.komoot.io/**', (r) => r.abort());
});

test('three destinations and secondary tasks share one map and workspace and browser Back restores navigation', async ({
  page,
}) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  await expect(nav.getByRole('link')).toHaveCount(3);
  await page.getByRole('button', { name: 'Try five Indian cities' }).click();
  await expect(page.locator('.geolens-marker')).toHaveCount(5);
  await openTask(page, 'Search');
  await page.getByRole('button', { name: 'Coordinates', exact: true }).click();
  await page.getByLabel('Point name').fill('Test point');
  await page.getByLabel('Latitude').fill('20');
  await page.getByLabel('Longitude').fill('73');
  await page.getByRole('button', { name: 'Add point', exact: true }).click();
  await nav.getByRole('link', { name: 'Layers', exact: true }).click();
  await openTask(page, 'Settings');
  await expect(page.getByLabel('App theme')).toBeVisible();
  await openTask(page, 'Settings');
  await page.getByLabel('App theme').selectOption('dark');
  await expect(page.locator('.app')).toHaveAttribute('data-theme', 'dark');
  await nav.getByRole('link', { name: 'Saved', exact: true }).click();
  await expect(
    page.getByText('Saved workspaces & files', { exact: true }),
  ).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/#settings$/);
  await nav.getByRole('link', { name: 'Workspace', exact: true }).click();
  await expect(page.getByTestId('location-card')).toHaveCount(6);
  await expect(page.locator('.map-canvas')).toHaveCount(1);
});

test('phone map sheet offers non-drag controls and safe narrow layout', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/#map');
  await page
    .getByRole('button', { name: 'Expand details sheet', exact: true })
    .click();
  await expect(
    page.getByRole('complementary', { name: 'Location workspace' }),
  ).toHaveAttribute('data-sheet', 'expanded');
  await page
    .getByRole('button', { name: 'Minimize details sheet', exact: true })
    .click();
  await expect(
    page.getByRole('complementary', { name: 'Location workspace' }),
  ).toHaveAttribute('data-sheet', 'peek');
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test.use({ serviceWorkers: 'block' });
