import { test, expect } from '@playwright/test';
import { initialWorkspace } from '../../src/domain/workspace';
import { ownerCities, ownerPhoton } from '../fixtures/owner-cities';
import { mkdirSync } from 'node:fs';

function capture(name: string) {
  const dir = '../docs/evidence/v211/interactions';
  mkdirSync(dir, { recursive: true });
  return `${dir}/${name}.png`;
}

test.use({ serviceWorkers: 'block' });

test('the owner eight-city scenario creates two independent groups through visible selection actions', async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.clock.install({ time: new Date('2026-12-24T12:00:00Z') });
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === '127.0.0.1') return route.continue();
    return url.hostname === 'photon.komoot.io'
      ? route.fulfill({ json: ownerPhoton(url.searchParams.get('q') ?? '') })
      : route.abort('blockedbyclient');
  });
  const workspace = initialWorkspace();
  workspace.settings.theme = 'grid';
  await page.addInitScript((w) => {
    if (!localStorage.getItem('geolens.workspace.v1'))
      localStorage.setItem('geolens.workspace.v1', JSON.stringify(w));
  }, workspace);
  await page.goto('/');
  for (const [groupIndex, name] of ['Gujarat', 'Rajasthan'].entries()) {
    for (const city of ownerCities.slice(groupIndex * 4, groupIndex * 4 + 4)) {
      await page
        .getByRole('button', { name: 'Find places', exact: true })
        .click();
      await page.clock.runFor(1300);
      const query = page.getByRole('textbox', {
        name: 'Search for a place',
        exact: true,
      });
      await query.fill(city.name);
      await query.press('Enter');
      await page
        .getByRole('button', { name: new RegExp(`^Add ${city.name},`) })
        .click();
      await expect(query).toHaveValue('');
    }
    await page.getByRole('button', { name: /^On this map \(/ }).click();
    const enable = page.getByRole('button', {
      name: 'Select locations for grouping',
      exact: true,
    });
    if (await enable.count()) await enable.click();
    for (const city of ownerCities.slice(groupIndex * 4, groupIndex * 4 + 4))
      await page
        .getByRole('checkbox', {
          name: `Select ${city.name} for grouping`,
          exact: true,
        })
        .check();
    await expect(page.getByText('4 selected', { exact: true })).toBeVisible();
    await page
      .getByRole('button', { name: 'Create group', exact: true })
      .click();
    await page
      .getByRole('textbox', { name: 'Selected group name', exact: true })
      .fill(name);
    await page
      .getByLabel('Selected group color', { exact: true })
      .fill(groupIndex ? '#c46e40' : '#3379a7');
    await page
      .getByRole('button', { name: 'Create group with 4 places', exact: true })
      .click();
    // Successful assignment returns to compact normal mode. Reenter to verify
    // the selection was actually cleared rather than merely hidden.
    await expect(enable).toBeVisible();
    await enable.click();
    await expect(page.getByText('0 selected', { exact: true })).toBeVisible();
    expect(
      await page
        .getByRole('checkbox', { name: /^Select .* for grouping$/ })
        .evaluateAll((inputs) =>
          inputs.every((input) => !(input as HTMLInputElement).checked),
        ),
    ).toBe(true);
    await page
      .getByRole('button', { name: 'Cancel selecting locations', exact: true })
      .click();
  }
  await page.getByRole('link', { name: 'Layers', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Select group Gujarat', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Select group Rajasthan', exact: true }),
  ).toBeVisible();
  await expect(page.locator('path[stroke="#3379a7"]')).toHaveCount(4);
  await expect(page.locator('path[stroke="#c46e40"]')).toHaveCount(4);
  await page.getByRole('button', { name: 'Save map', exact: true }).click();
  await page.reload();
  await expect(page.locator('.geolens-marker')).toHaveCount(8);
  await expect(
    page.getByRole('button', { name: 'Select group Gujarat', exact: true }),
  ).toBeVisible();
  await page.clock.runFor(6000);
  await page.screenshot({ path: capture('desktop-groups-light') });
  const beforeResize = await page.evaluate(
    () => JSON.parse(localStorage.getItem('geolens.workspace.v1')!).camera,
  );
  await page.setViewportSize({ width: 390, height: 900 });
  await page.clock.runFor(500);
  const afterResize = await page.evaluate(
    () => JSON.parse(localStorage.getItem('geolens.workspace.v1')!).camera,
  );
  expect(afterResize.lat).toBeCloseTo(beforeResize.lat, 1);
  expect(afterResize.lon).toBeCloseTo(beforeResize.lon, 1);
  expect(afterResize.zoom).toBe(beforeResize.zoom);
  await page.screenshot({ path: capture('phone-groups-light') });
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await page
    .getByRole('combobox', { name: 'App theme', exact: true })
    .selectOption('dark');
  await page.getByRole('link', { name: 'Layers', exact: true }).click();
  await page.clock.runFor(500);
  await page.screenshot({ path: capture('phone-groups-dark') });
  await page.setViewportSize({ width: 820, height: 1180 });
  await page.clock.runFor(500);
  await page.screenshot({ path: capture('tablet-groups-dark') });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.clock.runFor(500);
  await page.screenshot({ path: capture('desktop-groups-dark') });
});

test('primary Measure exposes a known two-place distance without changing the map or workspace geometry', async ({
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
  w.places = [
    ['london', 'London', 51.5074, -0.1278],
    ['paris', 'Paris', 48.8566, 2.3522],
    ['berlin', 'Berlin', 52.52, 13.405],
  ].map(([id, name, lat, lon], sequence) => ({
    id: String(id),
    name: String(name),
    lat: Number(lat),
    lon: Number(lon),
    sequence,
    kind: 'city',
    admin: '',
    countryCode: '',
    custom: false,
  }));
  w.groupSchemaVersion = 2;
  w.groups = [
    {
      id: 'pair',
      name: 'Capital pair',
      color: '#3379a7',
      visible: true,
      pointIds: ['london', 'paris'],
      mode: 'path',
    },
  ];
  w.camera = { lat: 50.7, lon: 5.1, zoom: 5 };
  await page.addInitScript(
    (value) =>
      localStorage.setItem('geolens.workspace.v1', JSON.stringify(value)),
    w,
  );
  await page.goto('/');
  const map = await page.locator('.map-canvas').elementHandle();
  await page.getByRole('link', { name: 'Measure', exact: true }).click();
  await expect(
    page.getByRole('combobox', { name: 'Measure from', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByLabel('Distance between chosen places', { exact: true }),
  ).toHaveText('343.6 km');
  await page.screenshot({ path: capture('desktop-measure-light') });
  await page
    .getByRole('combobox', { name: 'Measure to', exact: true })
    .selectOption('berlin');
  await expect(
    page.getByLabel('Distance between chosen places', { exact: true }),
  ).not.toHaveText('343.6 km');
  expect(await map!.evaluate((el) => el.isConnected)).toBe(true);
  await expect(page.locator('.geolens-marker')).toHaveCount(3);
  await page
    .getByRole('combobox', { name: 'Measurement scope', exact: true })
    .selectOption('pair');
  await page.getByRole('button', { name: 'Map tools', exact: true }).click();
  await page.getByText('Spatial tools', { exact: true }).click();
  await expect(
    page
      .getByRole('combobox', { name: 'Radius center', exact: true })
      .locator('option')
      .filter({ hasText: 'Berlin' }),
  ).toHaveCount(0);
});

test('a successful place add clears and focuses search while rejected additions and unsubmitted drafts survive', async ({
  page,
  context,
}) => {
  await page.clock.install({ time: new Date('2026-12-24T12:00:00Z') });
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === '127.0.0.1') return route.continue();
    if (url.hostname === 'photon.komoot.io')
      return route.fulfill({
        json: {
          type: 'FeatureCollection',
          features: [
            {
              type: 'Feature',
              geometry: { type: 'Point', coordinates: [68.97, 22.24] },
              properties: {
                osm_type: 'N',
                osm_id: url.searchParams.get('q')?.includes('duplicate')
                  ? 2
                  : 1,
                name: 'Dwarka',
                osm_key: 'place',
                osm_value: 'city',
                state: 'Gujarat',
                country: 'India',
                countrycode: 'IN',
              },
            },
          ],
        },
      });
    return route.abort('blockedbyclient');
  });
  const workspace = initialWorkspace();
  workspace.settings.theme = 'grid';
  await page.addInitScript(
    (w) => localStorage.setItem('geolens.workspace.v1', JSON.stringify(w)),
    workspace,
  );
  await page.goto('/');
  const query = page.getByRole('textbox', {
    name: 'Search for a place',
    exact: true,
  });
  await query.fill('Dwarka');
  await query.press('Enter');
  await page.getByRole('button', { name: /^Add Dwarka/ }).click();
  await expect(query).toHaveValue('');
  await expect(query).toBeFocused();
  await expect(page.locator('.search-panel .results > li')).toHaveCount(0);
  await expect(page.locator('.geolens-marker')).toHaveCount(1);
  await page.clock.runFor(1300);
  await query.fill('Dwarka duplicate');
  await query.press('Enter');
  await page.getByRole('button', { name: /^Add Dwarka/ }).click();
  await expect(query).toHaveValue('Dwarka duplicate');
  await expect(page.locator('.search-panel .results > li')).toHaveCount(1);
  await expect(page.locator('.geolens-marker')).toHaveCount(1);
  await query.fill('Unsubmitted Jaipur');
  await page.getByRole('link', { name: 'Maps', exact: true }).click();
  await page.getByRole('link', { name: 'Places', exact: true }).click();
  await expect(query).toHaveValue('Unsubmitted Jaipur');
});
