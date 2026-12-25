import { test, expect } from '@playwright/test';
import { initialWorkspace } from '../../src/domain/workspace';
import { mkdirSync } from 'node:fs';

test.use({ serviceWorkers: 'block' });

test('a place can be styled without focusing it and keeps its safe labels and marker identity after saving', async ({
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
  const marker = page.locator('.geolens-marker').first();
  const node = await marker.elementHandle();
  await page
    .getByRole('button', { name: 'Style Ahmedabad', exact: true })
    .click();
  const editor = page.getByRole('group', {
    name: 'Marker style for Ahmedabad',
    exact: true,
  });
  await editor.getByLabel('Marker color', { exact: true }).fill('#ad394b');
  await editor
    .getByRole('combobox', { name: 'Marker shape', exact: true })
    .selectOption('diamond');
  await editor
    .getByRole('combobox', { name: 'Marker size', exact: true })
    .selectOption('40');
  await editor
    .getByLabel('Custom label', { exact: true })
    .fill('<img onerror=alert(1)>');
  await expect(marker.locator('.marker-number')).toHaveAttribute(
    'data-shape',
    'diamond',
  );
  await expect(marker.locator('.marker-number')).toHaveCSS('width', '40px');
  await expect(marker.locator('.marker-number')).toHaveCSS(
    'background-color',
    'rgb(173, 57, 75)',
  );
  await expect(
    page
      .locator('.leaflet-tooltip')
      .filter({ hasText: '<img onerror=alert(1)>' }),
  ).toBeVisible();
  await expect(page.locator('.leaflet-tooltip img')).toHaveCount(0);
  await expect(page.locator('.place-select[aria-pressed="true"]')).toHaveCount(
    0,
  );
  expect(await node!.evaluate((el) => el.isConnected)).toBe(true);
  await editor.getByLabel('Show label', { exact: true }).uncheck();
  await expect(
    page
      .locator('.leaflet-tooltip')
      .filter({ hasText: '<img onerror=alert(1)>' }),
  ).toHaveCount(0);
  mkdirSync('../docs/evidence/v211/styles', { recursive: true });
  await page.setViewportSize({ width: 320, height: 900 });
  await page.getByRole('button', { name: 'Panel layout', exact: true }).click();
  await page
    .getByRole('button', { name: 'Expand details sheet', exact: true })
    .click();
  await editor.scrollIntoViewIfNeeded();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: '../docs/evidence/v211/styles/marker-editor-320.png',
  });
  await page.getByRole('button', { name: 'Save map', exact: true }).click();
  await page.reload();
  await expect(
    page.locator('.geolens-marker').first().locator('.marker-number'),
  ).toHaveAttribute('data-shape', 'diamond');
  await expect(
    page.locator('.geolens-marker').first().locator('.marker-number'),
  ).toHaveCSS('width', '40px');
});

test('a rejected group creation retains the form and never focuses a nonexistent group', async ({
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
  w.groupSchemaVersion = 2;
  w.groups = Array.from({ length: 2000 }, (_, i) => ({
    id: `g${i}`,
    name: `Existing ${i}`,
    color: '#2677a6',
    visible: true,
    pointIds: [],
  }));
  await page.addInitScript(
    (value) =>
      localStorage.setItem('geolens.workspace.v1', JSON.stringify(value)),
    w,
  );
  await page.goto('/#layers');
  await page
    .getByRole('button', { name: 'Create a group', exact: true })
    .click();
  const name = page.getByRole('textbox', {
    name: 'New group name',
    exact: true,
  });
  await name.fill('Retain this draft');
  await page.getByRole('button', { name: 'Create group', exact: true }).click();
  await expect(
    page.getByText(
      'Group identifier already exists or collection limit reached.',
      { exact: true },
    ),
  ).toBeVisible();
  await expect(name).toHaveValue('Retain this draft');
  await page.getByRole('button', { name: '← All groups', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Select group Existing 0', exact: true }),
  ).toBeVisible();
});
