import { test, expect } from '@playwright/test';
import { initialWorkspace } from '../../src/domain/workspace';
import { mkdirSync } from 'node:fs';

test.use({ serviceWorkers: 'block' });

test('the compact map legend toggles groups and marker families independently without changing camera or focus', async ({
  page,
  context,
}) => {
  await context.route('**/*', (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1'
      ? route.continue()
      : route.abort('blockedbyclient'),
  );
  const w = initialWorkspace();
  w.settings.theme = 'grid';
  w.places = ['Ahmedabad', 'Jaipur'].map((name, sequence) => ({
    id: name,
    name,
    sequence,
    lat: 23 + sequence,
    lon: 72 + sequence,
    kind: 'city',
    admin: '',
    countryCode: 'IN',
    custom: false,
  }));
  w.selectedId = 'Ahmedabad';
  w.groupSchemaVersion = 2;
  w.groups = [
    {
      id: 'g',
      name: 'Capital pair',
      color: '#147d70',
      visible: true,
      pointIds: ['Ahmedabad', 'Jaipur'],
      mode: 'path',
    },
  ];
  await page.addInitScript(
    (value) =>
      localStorage.setItem('geolens.workspace.v1', JSON.stringify(value)),
    w,
  );
  await page.goto('/');
  const map = await page.locator('.map-canvas').elementHandle();
  await page.getByText('Map layers', { exact: true }).click();
  const legend = page.getByRole('group', { name: 'Map legend', exact: true });
  await legend
    .getByRole('checkbox', { name: 'Place markers', exact: true })
    .uncheck();
  await expect(page.locator('.geolens-marker')).toHaveCount(0);
  await expect(
    legend.getByRole('checkbox', { name: 'Station markers', exact: true }),
  ).toBeChecked();
  await legend
    .getByRole('checkbox', { name: 'Place markers', exact: true })
    .check();
  await expect(page.locator('.geolens-marker')).toHaveCount(2);
  await legend
    .getByRole('checkbox', { name: 'Group Capital pair', exact: true })
    .uncheck();
  await expect(page.locator('path[stroke="#147d70"]')).toHaveCount(0);
  await legend
    .getByRole('checkbox', { name: 'Group Capital pair', exact: true })
    .check();
  await expect(page.locator('path[stroke="#147d70"]')).toHaveCount(1);
  await page.getByText('Map actions', { exact: true }).click();
  await expect(legend).toBeHidden();
  await page
    .getByRole('combobox', {
      name: 'Places outside groups: how they are joined',
      exact: true,
    })
    .focus();
  await page.keyboard.press('Escape');
  await expect(
    page.getByRole('combobox', {
      name: 'Places outside groups: how they are joined',
      exact: true,
    }),
  ).toBeHidden();
  await page.getByText('Map layers', { exact: true }).click();
  await legend
    .getByRole('checkbox', { name: 'Station markers', exact: true })
    .focus();
  await page.keyboard.press('Escape');
  await expect(legend).toBeHidden();
  expect(await map!.evaluate((el) => el.isConnected)).toBe(true);
  const current = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('geolens.workspace.v1')!),
  );
  expect(current.selectedId).toBe('Ahmedabad');
  expect(current.camera).toEqual(w.camera);
});

test('task controls fit the required sixteen widths and the compact sheet retains reachable layout alternatives', async ({
  page,
  context,
}) => {
  await context.route('**/*', (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1'
      ? route.continue()
      : route.abort('blockedbyclient'),
  );
  mkdirSync('../docs/evidence/v211/controls', { recursive: true });
  const workspace = initialWorkspace();
  workspace.settings.theme = 'grid';
  await page.addInitScript(
    (value) =>
      localStorage.setItem('geolens.workspace.v1', JSON.stringify(value)),
    workspace,
  );
  await page.goto('/');
  for (const width of [
    320, 360, 375, 390, 393, 412, 414, 430, 600, 768, 820, 1024, 1280, 1440,
    1920, 2560,
  ]) {
    await page.setViewportSize({ width, height: width === 820 ? 1180 : 900 });
    const toggle = page.getByRole('button', {
      name: 'Hide task panel',
      exact: true,
    });
    await expect(toggle).toBeInViewport();
    const rect = (await toggle.boundingBox())!;
    expect(rect.width).toBeGreaterThanOrEqual(44);
    expect(rect.height).toBeGreaterThanOrEqual(44);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    if ([320, 390, 820, 1440].includes(width))
      await page.screenshot({
        path: `../docs/evidence/v211/controls/panel-${width}.png`,
      });
  }
  await page.setViewportSize({ width: 320, height: 700 });
  const options = page.getByRole('button', {
    name: 'Panel layout',
    exact: true,
  });
  await options.click();
  await page
    .getByRole('button', { name: 'Minimize details sheet', exact: true })
    .click();
  await options.click();
  const expand = page.getByRole('button', {
    name: 'Expand details sheet',
    exact: true,
  });
  await expect(expand).toBeInViewport();
  await page.screenshot({
    path: '../docs/evidence/v211/controls/compact-layout-320.png',
  });
  await expand.click();
  await expect(page.locator('.sidebar')).toHaveAttribute(
    'data-sheet',
    'expanded',
  );
});

test('a persistent hamburger preserves the active draft and offers contextual sizing on desktop and phone', async ({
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
  const query = page.getByRole('textbox', {
    name: 'Search for a place',
    exact: true,
  });
  await query.fill('Unsubmitted Ahmedabad');
  const map = await page.locator('.map-canvas').elementHandle();
  const toggle = page.getByRole('button', {
    name: 'Hide task panel',
    exact: true,
  });
  await expect(toggle).toHaveAttribute('aria-controls', 'workspace-panel');
  await toggle.click();
  await expect(query).toBeHidden();
  await page
    .getByRole('button', { name: 'Show task panel', exact: true })
    .click();
  await expect(query).toHaveValue('Unsubmitted Ahmedabad');
  await expect(
    page.getByText('Panel size options', { exact: true }),
  ).toHaveCount(0);
  const options = page.getByRole('button', {
    name: 'Panel layout',
    exact: true,
  });
  await options.click();
  await page.getByRole('button', { name: 'Wide panel', exact: true }).click();
  await expect(
    page.getByRole('separator', { name: 'Resize inspector', exact: true }),
  ).toHaveAttribute('aria-valuenow', '600');
  await page.setViewportSize({ width: 390, height: 900 });
  await options.click();
  await page
    .getByRole('button', { name: 'Expand details sheet', exact: true })
    .click();
  await expect(page.locator('.sidebar')).toHaveAttribute(
    'data-sheet',
    'expanded',
  );
  await toggle.click();
  const show = page.getByRole('button', {
    name: 'Show task panel',
    exact: true,
  });
  await expect(show).toBeVisible();
  await show.focus();
  await page.keyboard.press('Enter');
  await expect(query).toHaveValue('Unsubmitted Ahmedabad');
  await options.click();
  await page.keyboard.press('Escape');
  await expect(options).toBeFocused();
  await expect(
    page.getByRole('button', { name: 'Expand details sheet', exact: true }),
  ).toBeHidden();
  expect(await map!.evaluate((node) => node.isConnected)).toBe(true);
});

test('wheel and trackpad-like input produce bounded pointer-centered zoom while panel scrolling leaves the camera alone', async ({
  page,
  context,
}) => {
  await context.route('**/*', (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1'
      ? route.continue()
      : route.abort('blockedbyclient'),
  );
  const w = initialWorkspace();
  w.settings.theme = 'grid';
  await page.addInitScript(
    (value) =>
      localStorage.setItem('geolens.workspace.v1', JSON.stringify(value)),
    w,
  );
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const camera = () =>
    page.evaluate(
      () => JSON.parse(localStorage.getItem('geolens.workspace.v1')!).camera,
    );
  const before = await camera();
  const bounds = (await page.locator('.map-canvas').boundingBox())!;
  await page.mouse.move(
    bounds.x + bounds.width / 2,
    bounds.y + bounds.height / 2,
  );
  await page.mouse.wheel(0, -120);
  await expect
    .poll(async () => (await camera()).zoom)
    .toBeGreaterThan(before.zoom);
  const after = await camera();
  expect(after.zoom - before.zoom).toBeLessThanOrEqual(1);
  expect(Math.abs(after.lat - before.lat)).toBeLessThan(0.05);
  expect(Math.abs(after.lon - before.lon)).toBeLessThan(0.05);
  for (let i = 0; i < 5; i++) await page.mouse.wheel(0, -2);
  // Let the last debounce window finish before measuring the whole burst.
  await page.waitForTimeout(250);
  await expect
    .poll(async () => (await camera()).zoom)
    .toBeGreaterThan(after.zoom);
  expect((await camera()).zoom - after.zoom).toBeLessThanOrEqual(0.5);
  const settled = await camera();
  await page.locator('.sidebar-content').hover();
  await page.mouse.wheel(0, 200);
  await page.waitForTimeout(200);
  expect(await camera()).toEqual(settled);
  await page.locator('.map-canvas').focus();
  await page.keyboard.press('+');
  await expect.poll(async () => (await camera()).zoom).toBe(settled.zoom + 1);
});

test('place focus toggles off independently of bulk selection and stays cleared after reload', async ({
  page,
  context,
}) => {
  await context.route('**/*', (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1'
      ? route.continue()
      : route.abort('blockedbyclient'),
  );
  const w = initialWorkspace();
  w.settings.theme = 'grid';
  w.places = ['Ahmedabad', 'Jaipur'].map((name, sequence) => ({
    id: name,
    name,
    sequence,
    lat: 23 + sequence,
    lon: 72 + sequence,
    kind: 'city',
    admin: '',
    countryCode: 'IN',
    custom: false,
  }));
  await page.addInitScript((value) => {
    if (!localStorage.getItem('geolens.workspace.v1'))
      localStorage.setItem('geolens.workspace.v1', JSON.stringify(value));
  }, w);
  await page.goto('/');
  await page.getByRole('button', { name: /^On this map \(/ }).click();
  const place = page.locator('.place-select').filter({ hasText: 'Ahmedabad' });
  await place.click();
  await expect(place).toHaveAttribute('aria-pressed', 'true');
  await page
    .getByRole('button', { name: 'Select locations for grouping', exact: true })
    .click();
  const bulk = page.getByRole('checkbox', {
    name: 'Select Ahmedabad for grouping',
    exact: true,
  });
  await bulk.check();
  await place.click();
  await expect(place).toHaveAttribute('aria-pressed', 'false');
  await expect(bulk).toBeChecked();
  await place.click();
  await page
    .getByRole('button', { name: 'Deselect place', exact: true })
    .click();
  await expect(place).toHaveAttribute('aria-pressed', 'false');
  await place.click();
  await page.keyboard.press('Escape');
  await expect(place).toHaveAttribute('aria-pressed', 'false');
  await expect(bulk).toBeChecked();
  await place.click();
  await page.locator('.map-canvas').click({ position: { x: 180, y: 150 } });
  await expect(place).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('button', { name: 'Save map', exact: true }).click();
  await page.reload();
  await expect(page.locator('.place-select[aria-pressed="true"]')).toHaveCount(
    0,
  );
  await expect(page.locator('.geolens-marker')).toHaveCount(2);
});
