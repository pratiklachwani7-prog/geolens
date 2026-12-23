import { test, expect } from '@playwright/test';
test('path creation animates only an explicit action and honors reduced motion', async ({
  page,
}) => {
  await page.route('https://tile.openstreetmap.org/**', (r) => r.abort());
  await page.route('https://photon.komoot.io/**', (r) => r.abort());
  await page.goto('/');
  await page.getByRole('button', { name: 'Try five Indian cities' }).click();
  await page.getByLabel('Ungrouped visualization mode').selectOption('path');
  await expect(page.locator('.connection-draw')).toHaveCount(4);
  await page
    .getByTestId('location-card')
    .first()
    .locator('.place-select')
    .click();
  const map = page.getByRole('region', {
    name: 'Interactive geographical map',
    exact: true,
  });
  await map.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.connection-draw')).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByLabel('Ungrouped visualization mode').selectOption('path');
  await expect(page.locator('.connection-draw')).toHaveCount(0);
});

test.use({ serviceWorkers: 'block' });
