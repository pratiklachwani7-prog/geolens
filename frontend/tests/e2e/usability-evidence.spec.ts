import { openTask } from '../task-navigation';
import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { initialWorkspace } from '../../src/domain/workspace';
import { lokoSchedule } from '../fixtures/loko';

test.use({
  serviceWorkers: 'block',
  ...(process.env.UI_BASELINE ? { baseURL: 'http://127.0.0.1:4174' } : {}),
});
test('capture implemented workspace domains with deterministic data', async ({
  context,
  page,
}) => {
  await context.route('**/*', (r) => {
    const u = new URL(r.request().url());
    if (u.hostname === '127.0.0.1') return r.continue();
    if (u.hostname === 'photon.komoot.io')
      return r.fulfill({
        json: {
          type: 'FeatureCollection',
          features: ['town', 'administrative', 'station'].map((kind, i) => ({
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [74.25 + i / 100, 22.83] },
            properties: {
              osm_type: 'N',
              osm_id: 901 + i,
              name: 'Dahod',
              osm_value: kind,
              osm_key: kind === 'station' ? 'railway' : 'place',
              state: 'Gujarat',
              country: 'India',
            },
          })),
        },
      });
    if (u.hostname !== 'lokox.devh.in') return r.abort('blockedbyclient');
    const headers = {
      'access-control-allow-origin': '*',
      'access-control-allow-methods': 'GET, POST, OPTIONS',
      'access-control-allow-headers': 'content-type',
    };
    if (r.request().method() === 'OPTIONS')
      return r.fulfill({ status: 204, headers });
    return r.fulfill({
      headers,
      json: u.pathname.endsWith('/train/schedule')
        ? lokoSchedule(r.request().postDataJSON().train)
        : [
            { '00007': 'Contract fixture seven' },
            { '00008': 'Contract fixture eight' },
          ],
    });
  });
  const w = initialWorkspace();
  w.settings.theme = 'grid';
  w.places = [
    ['Ahmedabad', 72.58, 23.02],
    ['Vadodara', 73.18, 22.3],
    ['Dahod', 74.25, 22.83],
    ['Surat', 72.83, 21.17],
    ['Ajmer', 74.64, 26.45],
    ['Beawar', 74.32, 26.1],
    ['Jaipur', 75.78, 26.91],
  ].map(([name, lon, lat], i) => ({
    id: `city-${i}`,
    name: String(name),
    lon: Number(lon),
    lat: Number(lat),
    kind: 'custom',
    admin: 'Fixture coordinates',
    countryCode: 'IN',
    custom: true,
    sequence: i,
  }));
  w.groups = [
    {
      id: 'gujarat',
      name: 'Gujarat cities',
      color: '#2255aa',
      visible: true,
      mode: 'shape',
      pointIds: ['city-0', 'city-1', 'city-2', 'city-3'],
    },
    {
      id: 'rajasthan',
      name: 'Rajasthan cities',
      color: '#dd6655',
      visible: true,
      mode: 'shape',
      pointIds: ['city-4', 'city-5', 'city-6'],
    },
  ];
  w.groupSchemaVersion = 2;
  await page.addInitScript((data) => {
    if (!localStorage.getItem('geolens.workspace.v1'))
      localStorage.setItem('geolens.workspace.v1', JSON.stringify(data));
  }, w);
  const folder = process.env.REDESIGN_BASELINE
    ? '../docs/evidence/redesign/before'
    : `../docs/evidence/redesign/usability/${process.env.UI_BASELINE ? 'before' : 'after'}`;
  mkdirSync(folder, { recursive: true });
  async function capture(name: string) {
    for (const width of [390, 820, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.screenshot({ path: `${folder}/${name}-${width}.png` });
    }
  }
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  await page.goto('/#map');
  await expect(page.locator('.geolens-marker')).toHaveCount(7);
  await capture('workspace-groups');
  await page.locator('.place-list').scrollIntoViewIfNeeded();
  await capture('locations');
  await nav.getByRole('link', { name: 'Layers', exact: true }).click();
  await page.getByText('Location groups', { exact: true }).click();
  await page
    .getByLabel('New group name', { exact: true })
    .scrollIntoViewIfNeeded();
  await capture('groups');
  if (!process.env.UI_BASELINE) {
    await page
      .getByRole('button', { name: 'Compare groups', exact: true })
      .click();
    await expect(
      page.getByText('Advanced group comparison', { exact: true }),
    ).toBeFocused();
  }
  await openTask(page, 'Search');
  await page.getByLabel('Search for a place', { exact: true }).fill('Dahod');
  await page
    .locator('form')
    .getByRole('button', { name: 'Search', exact: true })
    .click();
  await expect(page.locator('.results li')).toHaveCount(3);
  await page.locator('.results').scrollIntoViewIfNeeded();
  await capture('search');
  await page
    .getByRole('combobox', { name: 'Search for', exact: true })
    .selectOption('trains');
  await page
    .getByLabel('Real train number or name', { exact: true })
    .fill('Contract');
  await page
    .getByRole('button', { name: 'Search real trains', exact: true })
    .click();
  await expect(page.locator('.rail-search-results li')).toHaveCount(2);
  if (!process.env.UI_BASELINE)
    expect(
      (await new AxeBuilder({ page }).include('.rail-search-results').analyze())
        .violations,
    ).toEqual([]);
  await page.locator('.rail-search-results').scrollIntoViewIfNeeded();
  await capture('trains');
  for (const [number, name] of [
    ['00007', 'seven'],
    ['00008', 'eight'],
  ]) {
    await page
      .getByRole('button', {
        name: `Load schedule Contract fixture ${name} ${number}`,
        exact: true,
      })
      .click();
    await page
      .getByRole('button', {
        name: new RegExp(`Add real journey ${number} stops`),
      })
      .first()
      .click();
  }
  await nav.getByRole('link', { name: 'Workspace', exact: true }).click();
  await expect(page.locator('.railway-marker')).toHaveCount(3);
  await capture('two-trains');
  await nav.getByRole('link', { name: 'Saved', exact: true }).click();
  await capture('saved');
});
