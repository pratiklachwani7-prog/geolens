import { test, expect } from '@playwright/test';
test('pointer reordering and keyboard move buttons preserve original-order recovery', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.route('https://tile.openstreetmap.org/**', (r) => r.abort());
  await page.route('https://photon.komoot.io/**', (r) => r.abort());
  await page.goto('/');
  await page.getByRole('button', { name: 'Try five Indian cities' }).click();
  await page
    .getByLabel('Actions and coordinates for Ahmedabad', { exact: true })
    .click();
  const handle = page.getByRole('button', {
    name: 'Drag Ahmedabad to reorder',
    exact: true,
  });
  const from = await handle.boundingBox(),
    to = await page.getByTestId('location-card').nth(2).boundingBox();
  expect(from).not.toBeNull();
  expect(to).not.toBeNull();
  await page.mouse.move(from!.x + from!.width / 2, from!.y + from!.height / 2);
  await page.mouse.down();
  await page.mouse.move(to!.x + to!.width / 2, to!.y + to!.height / 2, {
    steps: 8,
  });
  await page.mouse.up();
  await expect(page.getByTestId('location-card').nth(2)).toContainText(
    'Ahmedabad',
  );
  await expect(page.getByTestId('location-card').first()).toContainText(
    'Vadodara',
  );
  await page
    .getByRole('button', { name: 'Move Ahmedabad up', exact: true })
    .focus();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('location-card').nth(1)).toContainText(
    'Ahmedabad',
  );
  await page
    .getByRole('combobox', { name: 'Arrange by', exact: true })
    .selectOption('original');
  await expect(page.getByTestId('location-card').first()).toContainText(
    'Ahmedabad',
  );
});

test.use({ serviceWorkers: 'block' });
