import { test, expect } from '@playwright/test';
import { initialWorkspace } from '../../src/domain/workspace';
import { lokoSchedule } from '../fixtures/loko';
import { mkdirSync } from 'node:fs';

test.use({ serviceWorkers: 'block' });

test('added route actions open its inspector, focus and remove only that route while keeping another saved reference', async ({
  page,
  context,
}) => {
  await page.clock.install();
  await page.setViewportSize({ width: 390, height: 900 });
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === '127.0.0.1') return route.continue();
    if (url.pathname.endsWith('/search/train'))
      return route.fulfill({ json: [{ '00007': 'Contract fixture seven' }] });
    if (url.pathname.endsWith('/train/schedule'))
      return route.fulfill({ json: lokoSchedule() });
    return route.abort('blockedbyclient');
  });
  const w = initialWorkspace();
  w.settings.theme = 'grid';
  w.railwaySchemaVersion = 1;
  w.railwayLayers = [
    {
      id: 'keep',
      providerId: 'loko',
      serviceId: 'loko:00009',
      catalogVersion: 'unavailable-old-version',
      fromSequence: 1,
      toSequence: 4,
      color: '#2677a6',
      visible: true,
      accuracyLevel: 2,
    },
  ];
  await page.addInitScript(
    (value) =>
      localStorage.setItem('geolens.workspace.v1', JSON.stringify(value)),
    w,
  );
  await page.goto('/#trains');
  await page
    .getByRole('textbox', { name: 'Train name or number', exact: true })
    .fill('00007');
  await page.getByRole('button', { name: 'Find trains', exact: true }).click();
  await page.clock.runFor(800);
  await page
    .getByRole('button', {
      name: 'Load schedule Contract fixture seven 00007',
      exact: true,
    })
    .click();
  await page.clock.runFor(800);
  await page.getByRole('button', { name: /^Add journey 00007/ }).click();
  const map = await page.locator('.map-canvas').elementHandle();
  await page.getByRole('button', { name: 'Panel layout', exact: true }).click();
  await page
    .getByRole('button', { name: 'Expand details sheet', exact: true })
    .click();
  mkdirSync('../docs/evidence/v211/journeys', { recursive: true });
  await page.screenshot({
    path: '../docs/evidence/v211/journeys/added-phone.png',
  });
  await page.getByRole('button', { name: 'Focus route', exact: true }).click();
  expect(await map!.evaluate((node) => node.isConnected)).toBe(true);
  await page.getByRole('button', { name: 'Style route', exact: true }).click();
  await expect(
    page.getByLabel('Selected train color', { exact: true }),
  ).toBeVisible();
  await page
    .getByLabel('Selected train color', { exact: true })
    .fill('#ad394b');
  await page.getByRole('link', { name: 'Trains', exact: true }).click();
  await page
    .locator('.route-added-actions')
    .getByRole('button', { name: 'Remove', exact: true })
    .click();
  await expect
    .poll(() =>
      page.evaluate(() =>
        JSON.parse(
          localStorage.getItem('geolens.workspace.v1')!,
        ).railwayLayers.map((layer: { id: string }) => layer.id),
      ),
    )
    .toEqual(['keep']);
  await expect(page.locator('.railway-marker')).toHaveCount(0);
});
