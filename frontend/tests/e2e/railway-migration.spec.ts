import { test, expect } from '@playwright/test';
import { initialWorkspace } from '../../src/domain/workspace';

test('adding the first railway layer preserves a railway-free raw workspace before migration', async ({
  page,
  context,
}) => {
  await context.route('**/*', (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1'
      ? route.continue()
      : route.abort('blockedbyclient'),
  );
  const original = initialWorkspace();
  original.settings.theme = 'grid';
  const raw = JSON.stringify(original);
  await page.addInitScript((raw) => {
    if (!localStorage.getItem('geolens.workspace.v1'))
      localStorage.setItem('geolens.workspace.v1', raw);
  }, raw);
  await page.goto('/#new');
  await page
    .getByRole('combobox', { name: 'Search for', exact: true })
    .selectOption('trains');
  await page
    .getByRole('checkbox', { name: 'Use fictional train data for search' })
    .check();
  await page
    .getByRole('textbox', { name: 'Train number or name', exact: true })
    .fill('Loop');
  await page
    .getByRole('button', { name: 'Search trains', exact: true })
    .click();
  await page.getByRole('button', { name: /^Add Synthetic Loop/ }).click();
  await expect(page.locator('.railway-marker')).toHaveCount(2);
  expect(
    await page.evaluate(() =>
      localStorage.getItem('geolens.workspace.v1.pre-layers-backup'),
    ),
  ).toBe(raw);
  await page.reload();
  await expect(page.locator('.railway-marker')).toHaveCount(2);
  expect(
    await page.evaluate(() =>
      localStorage.getItem('geolens.workspace.v1.pre-layers-backup'),
    ),
  ).toBe(raw);
});

test.use({ serviceWorkers: 'block' });
