import { test, expect } from '@playwright/test';
import { openMapActions, openTask } from '../task-navigation';
test('path creation animates only an explicit action and honors reduced motion', async ({
  page,
}) => {
  await page.route('**/*', (r) =>
    new URL(r.request().url()).hostname === '127.0.0.1'
      ? r.continue()
      : r.abort('blockedbyclient'),
  );
  await page.goto('/');
  await page.getByRole('button', { name: 'Try five Indian cities' }).click();
  await openMapActions(page);
  await page
    .getByLabel('Places outside groups: how they are joined')
    .selectOption('path');
  await expect(page.locator('.connection-draw')).toHaveCount(4);
  await page.keyboard.press('Escape');
  await openTask(page, 'Workspace');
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
  await openMapActions(page);
  await page
    .getByLabel('Places outside groups: how they are joined')
    .selectOption('path');
  await expect(page.locator('.connection-draw')).toHaveCount(0);
});

test.use({ serviceWorkers: 'block' });
