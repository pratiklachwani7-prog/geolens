import { test, expect } from '@playwright/test';
import { openTask } from '../task-navigation';
import { lokoSchedule } from '../fixtures/loko';
import { initialWorkspace } from '../../src/domain/workspace';
import { mkdirSync } from 'node:fs';

test.use({ serviceWorkers: 'block' });
test('header Save writes through the same guarded map library and Files is a separate intent', async ({
  page,
  context,
}) => {
  await context.route('**/*', (r) =>
    new URL(r.request().url()).hostname === '127.0.0.1'
      ? r.continue()
      : r.abort('blockedbyclient'),
  );
  await page.goto('/');
  await page
    .getByRole('button', { name: 'Try five Indian cities', exact: true })
    .click();
  await page.getByRole('button', { name: 'Save map', exact: true }).click();
  await expect(
    page.getByText('Map saved on this device.', { exact: true }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Maps', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Restore previous save', exact: true }),
  ).toBeEnabled();
  await expect(
    page.getByRole('combobox', { name: 'Import file format', exact: true }),
  ).toHaveCount(0);
  await page
    .getByRole('group', { name: 'Library section', exact: true })
    .getByRole('button', { name: 'Files', exact: true })
    .click();
  await expect(
    page.getByRole('combobox', { name: 'Import file format', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('textbox', { name: 'Workspace name', exact: true }),
  ).toHaveCount(0);
});
test('optional detailed basemap keeps Leaflet features and falls back truthfully on provider failure', async ({
  page,
  context,
}) => {
  const pageErrors: string[] = [];
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type()))
      console.log('renderer diagnostic', message.text());
  });
  page.on('pageerror', (error) => pageErrors.push(error.message));
  let fail = false;
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === '127.0.0.1') return route.continue();
    if (url.hostname === 'tiles.openfreemap.org')
      return fail
        ? route.fulfill({
            status: 503,
            body: 'Fixture unavailable',
            headers: { 'access-control-allow-origin': '*' },
          })
        : route.fulfill({
            json: {
              version: 8,
              sources: {},
              layers: [
                {
                  id: 'fixture-background',
                  type: 'background',
                  paint: { 'background-color': '#e3edf0' },
                },
              ],
            },
            headers: { 'access-control-allow-origin': '*' },
          });
    return route.abort('blockedbyclient');
  });
  const w = initialWorkspace();
  w.settings.theme = 'grid';
  w.places = [
    {
      id: 'a',
      name: 'Fixture place',
      lat: 23,
      lon: 72,
      kind: 'city',
      admin: '',
      countryCode: 'IN',
      sequence: 0,
      custom: false,
    },
  ];
  await page.addInitScript((value) => {
    if (!localStorage.getItem('geolens.workspace.v1'))
      localStorage.setItem('geolens.workspace.v1', JSON.stringify(value));
  }, w);
  await page.goto('/');
  const node = await page.locator('.geolens-marker').elementHandle();
  await page
    .getByRole('combobox', { name: 'Map basemap', exact: true })
    .selectOption('detail');
  await expect(page.locator('.maplibregl-canvas')).toHaveCount(1);
  await expect(
    page.getByText('Detailed map ready', { exact: true }),
  ).toBeAttached();
  expect(await node!.evaluate((el) => el.isConnected)).toBe(true);
  await page
    .getByRole('combobox', { name: 'Map basemap', exact: true })
    .selectOption('atlas');
  await expect(page.locator('.maplibregl-canvas')).toHaveCount(0);
  fail = true;
  await page
    .getByRole('combobox', { name: 'Map basemap', exact: true })
    .selectOption('detail');
  await expect(
    page.getByText('Detailed map unavailable. Using local Atlas.', {
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.locator('.maplibregl-canvas')).toHaveCount(0);
  expect(await node!.evaluate((el) => el.isConnected)).toBe(true);
  await openTask(page, 'Settings');
  await page.getByLabel('App theme', { exact: true }).selectOption('dark');
  await expect(
    page.getByText('Detailed map unavailable. Using local Atlas.', {
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.locator('.maplibregl-canvas')).toHaveCount(0);
  expect(pageErrors).toEqual([]);
});
test('direct real railway discovery and remembered accessible inspector sizing', async ({
  page,
  context,
}) => {
  await context.route('**/*', (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1'
      ? route.continue()
      : route.abort('blockedbyclient'),
  );
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.getByRole('link', { name: 'Trains', exact: true }).click();
  await expect(
    page.getByRole('textbox', {
      name: 'Train name or number',
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.getByRole('checkbox', { name: /fictional/i })).toHaveCount(
    0,
  );
  await expect(
    page.getByRole('combobox', { name: 'Search for', exact: true }),
  ).toHaveCount(0);
  const resize = page.getByRole('separator', {
    name: 'Resize inspector',
    exact: true,
  });
  await resize.focus();
  await page.keyboard.press('End');
  await expect(resize).toHaveAttribute('aria-valuenow', '600');
  await page.reload();
  await expect(resize).toHaveAttribute('aria-valuenow', '600');
  await page.getByRole('button', { name: 'Panel layout', exact: true }).click();
  await page
    .getByRole('button', { name: 'Comfortable panel', exact: true })
    .click();
  await expect(resize).toHaveAttribute('aria-valuenow', '380');
  await page.setViewportSize({ width: 390, height: 900 });
  const handle = page.getByRole('separator', {
    name: 'Resize task sheet',
    exact: true,
  });
  await expect(handle).toBeVisible();
  await page.getByRole('button', { name: 'Panel layout', exact: true }).click();
  await page
    .getByRole('button', { name: 'Expand details sheet', exact: true })
    .click();
  await expect(page.locator('.sidebar')).toHaveAttribute(
    'data-sheet',
    'expanded',
  );
  await page.getByRole('button', { name: 'Panel layout', exact: true }).click();
  await page
    .getByRole('button', { name: 'Minimize details sheet', exact: true })
    .click();
  await expect(page.locator('.sidebar')).toHaveAttribute('data-sheet', 'peek');
});

test('canonical shared memberships are visible and group properties open as one inspector', async ({
  page,
  context,
}) => {
  await context.route('**/*', (r) =>
    new URL(r.request().url()).hostname === '127.0.0.1'
      ? r.continue()
      : r.abort('blockedbyclient'),
  );
  const workspace = initialWorkspace();
  workspace.settings.theme = 'grid';
  workspace.places = [
    {
      id: 'jaipur',
      name: 'Jaipur',
      lat: 26.91,
      lon: 75.79,
      kind: 'city',
      admin: 'Rajasthan',
      countryCode: 'IN',
      custom: false,
      sequence: 0,
    },
  ];
  workspace.selectedId = 'jaipur';
  workspace.groupSchemaVersion = 2;
  workspace.groups = [
    {
      id: 'raj',
      name: 'Rajasthan cities',
      pointIds: ['jaipur'],
      color: '#c46e40',
      visible: true,
      mode: 'shape',
    },
    {
      id: 'shared',
      name: 'Shared places',
      pointIds: ['jaipur'],
      color: '#3379a7',
      visible: true,
      mode: 'markers',
    },
  ];
  await page.addInitScript((w) => {
    if (!localStorage.getItem('geolens.workspace.v1'))
      localStorage.setItem('geolens.workspace.v1', JSON.stringify(w));
  }, workspace);
  await page.goto('/#layers');
  await expect(
    page.getByRole('textbox', { name: 'Rename Rajasthan cities', exact: true }),
  ).toHaveCount(0);
  await page
    .getByRole('button', { name: 'Select group Rajasthan cities', exact: true })
    .click();
  await expect(
    page.getByRole('textbox', { name: 'Rename Rajasthan cities', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('checkbox', {
      name: 'Jaipur belongs to Rajasthan cities',
      exact: true,
    }),
  ).toBeChecked();
  mkdirSync('../docs/evidence/v211/regression/v29', { recursive: true });
  await page.screenshot({
    path: '../docs/evidence/v211/regression/v29/group-inspector.png',
  });
  await expect(
    page.getByRole('checkbox', {
      name: 'Jaipur belongs to Shared places',
      exact: true,
    }),
  ).toBeChecked();
  await page
    .getByRole('checkbox', {
      name: 'Jaipur belongs to Shared places',
      exact: true,
    })
    .uncheck();
  await expect(
    page.getByRole('checkbox', {
      name: 'Jaipur belongs to Rajasthan cities',
      exact: true,
    }),
  ).toBeChecked();
});

test('schedule preview draws before Add and preserves ordered repeated stops without saving prematurely', async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === '127.0.0.1') return route.continue();
    if (url.hostname !== 'lokox.devh.in') return route.abort('blockedbyclient');
    if (route.request().method() === 'OPTIONS')
      return route.fulfill({
        status: 204,
        headers: {
          'access-control-allow-origin': '*',
          'access-control-allow-methods': 'GET,POST,OPTIONS',
          'access-control-allow-headers': 'content-type',
        },
      });
    return route.fulfill({
      json: url.pathname.endsWith('/search/train')
        ? [{ '00007': 'Contract fixture seven' }]
        : lokoSchedule(),
      headers: { 'access-control-allow-origin': '*' },
    });
  });
  await page.goto('/#trains');
  await page
    .getByRole('textbox', { name: 'Train name or number', exact: true })
    .fill('Contract');
  await page.getByRole('button', { name: 'Find trains', exact: true }).click();
  await page
    .getByRole('button', {
      name: 'Preview journey Contract fixture seven 00007',
      exact: true,
    })
    .click();
  await expect(page.locator('.railway-marker')).toHaveCount(3);
  await expect(page.locator('.railway-terminal')).toHaveCount(2);
  await expect(page.locator('.railway-intermediate')).toHaveCount(1);
  await expect(
    page.getByRole('heading', { name: 'Contract fixture 00007', exact: true }),
  ).toBeInViewport();
  await expect(
    page
      .getByRole('list', { name: 'Scheduled stops', exact: true })
      .locator('li'),
  ).toHaveCount(4);
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem('geolens.workspace.v1') ?? '{}')
          .railwayLayers?.length ?? 0,
    ),
  ).toBe(0);
  const add = page.getByRole('button', { name: /^Add journey 00007/ });
  await expect(add).toBeInViewport();
  await expect(
    page.getByRole('button', { name: 'Panel layout', exact: true }),
  ).toBeVisible();
  mkdirSync('../docs/evidence/v211/regression/v29', { recursive: true });
  await page.screenshot({
    path: '../docs/evidence/v211/regression/v29/phone-preview.png',
  });
  await add.click();
  await expect(page.getByText('Added to map', { exact: true })).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Style route', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Focus route', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'New search', exact: true }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Layers', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'On this map', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('checkbox', { name: /^Compare train Contract/ }),
  ).toHaveCount(1);
});
