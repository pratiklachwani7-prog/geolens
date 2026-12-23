import { test, expect, type Page } from '@playwright/test';
import { initialWorkspace } from '../../src/domain/workspace';

async function maps(page: Page) {
  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'Workspace', exact: true })
    .click();
}

test.beforeEach(async ({ page }) => {
  await page.route('https://tile.openstreetmap.org/**', (r) =>
    r.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"/>',
    }),
  );
  await page.route('https://photon.komoot.io/**', (r) => r.abort());
});

test('large location lists keep global ordering across bounded pages and reveal a selected marker', async ({
  page,
}) => {
  const w = initialWorkspace();
  w.settings.theme = 'grid';
  w.settings.labels = false;
  w.places = Array.from({ length: 250 }, (_, i) => ({
    id: `page:${i}`,
    name: `Point ${i}`,
    lat: 20 + i / 1000,
    lon: 72,
    kind: 'custom point',
    admin: 'fixture',
    countryCode: '',
    custom: true,
    sequence: i,
  }));
  await page.addInitScript(
    (w) => localStorage.setItem('geolens.workspace.v1', JSON.stringify(w)),
    w,
  );
  await page.goto('/');
  await maps(page);
  await expect(page.getByTestId('location-card')).toHaveCount(100);
  await page.getByRole('button', { name: 'Next locations page' }).click();
  await expect(page.getByTestId('location-card').first()).toContainText(
    'Point 100',
  );
  await page.getByRole('button', { name: 'Next locations page' }).click();
  await expect(page.getByTestId('location-card')).toHaveCount(50);
  await page.getByRole('button', { name: 'Previous locations page' }).click();
  const marker = page.getByRole('button', {
    name: '250. Point 249',
    exact: true,
  });
  await marker.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('location-card')).toHaveCount(50);
  await expect(
    page.getByTestId('location-card').last().locator('.place-select'),
  ).toHaveAttribute('aria-pressed', 'true');
});

test('keyboard selection keeps focus on the activated marker while updating the list', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Try five Indian cities' }).click();
  await maps(page);
  const marker = page.getByRole('button', {
    name: '1. Ahmedabad',
    exact: true,
  });
  await marker.focus();
  await page.keyboard.press('Enter');
  await expect(
    page.getByTestId('location-card').first().locator('.place-select'),
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(marker).toBeFocused();
});

test('measurement tables render only when requested and close without retaining hidden rows', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Try five Indian cities' }).click();
  await maps(page);
  await expect(page.getByRole('table', { includeHidden: true })).toHaveCount(0);
  await page
    .getByText('Consecutive distances & initial bearings', { exact: false })
    .click();
  await expect(page.getByRole('table')).toHaveCount(1);
  await expect(page.getByRole('table').locator('tbody tr')).toHaveCount(4);
  await page
    .getByText('Consecutive distances & initial bearings', { exact: false })
    .click();
  await expect(page.getByRole('table', { includeHidden: true })).toHaveCount(0);
});

test.use({ serviceWorkers: 'block' });
