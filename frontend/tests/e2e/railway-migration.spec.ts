import { test, expect } from '@playwright/test';
import { initialWorkspace } from '../../src/domain/workspace';
import {
  mockRailways,
  addTrain,
  newTrainSearch,
} from '../fixtures/railway-wire';

test('adding the first railway layer preserves a railway-free raw workspace before migration', async ({
  page,
  context,
}) => {
  await page.clock.install();
  await mockRailways(context);
  const original = initialWorkspace();
  original.settings.theme = 'grid';
  const raw = JSON.stringify(original);
  await page.addInitScript((raw) => {
    if (!localStorage.getItem('geolens.workspace.v1'))
      localStorage.setItem('geolens.workspace.v1', raw);
  }, raw);
  await page.goto('/#trains');
  await addTrain(page, '90001');
  await expect(page.locator('.railway-marker')).toHaveCount(2);
  expect(
    await page.evaluate(() =>
      localStorage.getItem('geolens.workspace.v1.pre-layers-backup'),
    ),
  ).toBe(raw);
  await page.reload();
  await expect(page.locator('.railway-marker')).toHaveCount(0);
  await page
    .getByRole('button', { name: 'Load saved train 90001', exact: true })
    .click();
  await page.clock.runFor(800);
  await newTrainSearch(page);
  await expect(page.locator('.railway-marker')).toHaveCount(2);
  expect(
    await page.evaluate(() =>
      localStorage.getItem('geolens.workspace.v1.pre-layers-backup'),
    ),
  ).toBe(raw);
});

test.use({ serviceWorkers: 'block' });
