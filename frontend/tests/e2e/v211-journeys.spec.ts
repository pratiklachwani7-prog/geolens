import { test, expect } from '@playwright/test';
import { initialWorkspace } from '../../src/domain/workspace';
import { lokoSchedule } from '../fixtures/loko';
import { mkdirSync } from 'node:fs';

test.use({ serviceWorkers: 'block' });

test('route styling changes only the chosen train and preserves reference identity across save and reload', async ({
  page,
  context,
}) => {
  await page.clock.install();
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === '127.0.0.1') return route.continue();
    if (url.pathname.endsWith('/search/train'))
      return route.fulfill({
        json: [{ [url.searchParams.get('q')!]: 'Contract route' }],
      });
    if (url.pathname.endsWith('/train/schedule'))
      return route.fulfill({
        json: lokoSchedule(route.request().postDataJSON().train),
      });
    return route.abort('blockedbyclient');
  });
  const w = initialWorkspace();
  w.settings.theme = 'grid';
  await page.addInitScript((value) => {
    if (!localStorage.getItem('geolens.workspace.v1'))
      localStorage.setItem('geolens.workspace.v1', JSON.stringify(value));
  }, w);
  await page.goto('/#trains');
  for (const number of ['00007', '00008']) {
    await page
      .getByRole('textbox', { name: 'Train name or number', exact: true })
      .fill(number);
    await page
      .getByRole('button', { name: 'Find trains', exact: true })
      .click();
    await page.clock.runFor(800);
    await page
      .getByRole('button', {
        name: `Preview journey Contract route ${number}`,
        exact: true,
      })
      .click();
    await page.clock.runFor(800);
    await page
      .getByRole('button', { name: new RegExp(`^Add journey ${number}`) })
      .click();
    if (number === '00007')
      await page
        .getByRole('button', { name: 'New search', exact: true })
        .click();
  }
  const before = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('geolens.workspace.v1')!),
  );
  const map = await page.locator('.map-canvas').elementHandle();
  await page.getByRole('button', { name: 'Style route', exact: true }).click();
  await page
    .getByRole('button', { name: 'Route pattern Dash-dot', exact: true })
    .click();
  await page.getByText('Advanced route style', { exact: true }).click();
  await page.getByLabel('Route thickness', { exact: true }).fill('7');
  await page.getByLabel('Route opacity', { exact: true }).fill('0.4');
  await page.getByLabel('Route outline', { exact: true }).check();
  await page
    .getByRole('button', { name: 'Station preset All stops', exact: true })
    .click();
  await page.getByText('Advanced station style', { exact: true }).click();
  await page
    .getByRole('combobox', { name: 'Station labels', exact: true })
    .selectOption('none');
  await page.getByLabel('Shared station size', { exact: true }).fill('32');
  await page
    .getByRole('combobox', { name: 'Shared station shape', exact: true })
    .selectOption('diamond');
  await page
    .getByLabel('Shared station color', { exact: true })
    .fill('#ad394b');
  await expect(
    page.locator('.railway-symbol[data-shape="diamond"]'),
  ).toHaveCount(3);
  await expect(
    page.locator('.railway-symbol[data-shape="diamond"]').first(),
  ).toHaveCSS('width', '32px');
  const after = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('geolens.workspace.v1')!),
  );
  expect(after.railwayLayers[0]).toEqual(before.railwayLayers[0]);
  expect(after.railwayLayers[1]).toMatchObject({
    ...before.railwayLayers[1],
    routeStyle: { pattern: 'dash-dot', width: 7, opacity: 0.4, casing: true },
  });
  await expect(
    page.locator('path[stroke-dasharray="12 5 2 5"][stroke-width="7"]'),
  ).toHaveCount(3);
  expect(await map!.evaluate((el) => el.isConnected)).toBe(true);
  mkdirSync('../docs/evidence/v211/journeys', { recursive: true });
  await page.screenshot({
    path: '../docs/evidence/v211/journeys/station-style-desktop.png',
  });
  await page.setViewportSize({ width: 390, height: 900 });
  await page.getByRole('button', { name: 'Panel layout', exact: true }).click();
  await page
    .getByRole('button', { name: 'Expand details sheet', exact: true })
    .click();
  await page.screenshot({
    path: '../docs/evidence/v211/journeys/station-style-phone.png',
  });
  await page.getByRole('button', { name: 'Save map', exact: true }).click();
  await page.reload();
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem('geolens.workspace.v1')!).railwayLayers,
    ),
  ).toEqual(after.railwayLayers);
});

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
      name: 'Preview journey Contract fixture seven 00007',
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
