import { openMapActions, sizeTaskSheet } from '../task-navigation';
import { openTask } from '../task-navigation';
import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';

test.use({
  serviceWorkers: 'block',
  ...(process.env.UI_BASELINE ? { baseURL: 'http://127.0.0.1:4174' } : {}),
});

test('map search reopens a minimized sheet in search mode after using coordinates', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/#new');
  await page.getByRole('button', { name: 'Coordinates', exact: true }).click();
  await openTask(page, 'Workspace');
  await sizeTaskSheet(page, 'Minimize details sheet');
  await openMapActions(page);
  await page
    .getByRole('button', { name: 'Search places', exact: true })
    .click();
  await expect(
    page.getByLabel('Search for a place', { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByLabel('Search for a place', { exact: true }),
  ).toBeFocused();
});
test.beforeEach(async ({ context }) => {
  await context.route('**/*', (r) => {
    const url = new URL(r.request().url());
    if (url.hostname === '127.0.0.1') return r.continue();
    if (url.hostname === 'photon.komoot.io')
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
    return r.abort('blockedbyclient');
  });
});

test('compact location rows reveal coordinates and management actions on request', async ({
  page,
}) => {
  await page.goto('/');
  await page
    .getByRole('button', { name: 'Try five Indian cities', exact: true })
    .click();
  const row = page.getByTestId('location-card').first();
  await expect(
    row.getByRole('button', { name: 'Remove Ahmedabad', exact: true }),
  ).not.toBeVisible();
  await row
    .getByLabel('Actions and coordinates for Ahmedabad', { exact: true })
    .click();
  await expect(
    row.getByRole('button', { name: 'Remove Ahmedabad', exact: true }),
  ).toBeVisible();
  await expect(
    row.getByRole('button', { name: 'Move Ahmedabad down', exact: true }),
  ).toBeEnabled();
});

test('long provider names wrap, clear returns focus and keyboard search works in both themes', async ({
  page,
}) => {
  await page.route('https://photon.komoot.io/**', (r) =>
    r.fulfill({
      json: {
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [74.25, 22.83] },
            properties: {
              osm_type: 'N',
              osm_id: 999,
              name: 'Long geographical name '.repeat(12),
              osm_value: 'administrative',
              state: 'Long administrative description '.repeat(12),
              country: 'India',
            },
          },
        ],
      },
    }),
  );
  await page.setViewportSize({ width: 320, height: 700 });
  for (const theme of ['light', 'dark']) {
    await page.goto('/#layers');
    await openTask(page, 'Settings');
    await page.getByLabel('App theme').selectOption(theme);
    await openTask(page, 'Search');
    await page
      .getByLabel('Search for a place', { exact: true })
      .fill('Long place');
    await page.getByLabel('Search for a place', { exact: true }).press('Enter');
    const row = page.locator('.results li');
    await expect(row).toHaveCount(1);
    await row.scrollIntoViewIfNeeded();
    expect(await row.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(
      true,
    );
    expect(
      (await new AxeBuilder({ page }).include('.search-panel').analyze())
        .violations,
    ).toEqual([]);
    await page
      .getByRole('button', { name: 'Clear place search', exact: true })
      .click();
    await expect(
      page.getByLabel('Search for a place', { exact: true }),
    ).toHaveValue('');
    await expect(
      page.getByLabel('Search for a place', { exact: true }),
    ).toBeFocused();
  }
});

test('group assignment is reachable before a long location list', async ({
  page,
}) => {
  await page.goto('/');
  await page
    .getByRole('button', { name: 'Try five Indian cities', exact: true })
    .click();
  const assignment = page.getByRole('region', {
    name: 'Group places',
    exact: true,
  });
  const list = page.locator('.place-list');
  expect(
    await assignment.evaluate(
      (e) =>
        !!(
          e.compareDocumentPosition(document.querySelector('.place-list')!) &
          Node.DOCUMENT_POSITION_FOLLOWING
        ),
    ),
  ).toBe(true);
  await assignment
    .getByRole('button', { name: 'Select locations for grouping', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Select all locations', exact: true })
    .click();
  await page.getByRole('button', { name: 'Create group', exact: true }).click();
  await page
    .getByLabel('Selected group name', { exact: true })
    .fill('Gujarat cities');
  await page
    .getByLabel('Selected group color', { exact: true })
    .fill('#2255aa');
  await page
    .getByRole('button', { name: 'Create group with 5 places', exact: true })
    .click();
  await expect(list.locator('.membership-label')).toHaveCount(5);
  await expect(
    page
      .getByRole('navigation', { name: 'Main navigation' })
      .getByRole('link', { name: 'Layers', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Save map', exact: true }).click();
  await openTask(page, 'Saved');
  await expect(page).toHaveURL(/#saved$/);
});

test('search rows separate metadata and actions; add repeatedly inside the map', async ({
  page,
}) => {
  await page.goto('/#new');
  await page.getByLabel('Search for a place', { exact: true }).fill('Dahod');
  await page
    .locator('form')
    .getByRole('button', { name: 'Search', exact: true })
    .click();
  await expect(page.locator('.results li')).toHaveCount(3);
  const folder = '../docs/evidence/v211/regression/redesign/usability';
  mkdirSync(folder, { recursive: true });
  if (process.env.UI_BEFORE) {
    for (const width of [390, 820, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.screenshot({ path: `${folder}/before-search-${width}.png` });
    }
    return;
  }
  const row = page.locator('.results li').first();
  await expect(row.getByText('Town', { exact: true })).toBeVisible();
  await expect(row.getByText('Gujarat, India', { exact: true })).toBeVisible();
  await expect(
    row.getByRole('button', { name: 'Add Dahod, Gujarat, India' }),
  ).toHaveText('Add');
  await page.goto('/#map');
  await openTask(page, 'Workspace');
  await page
    .getByRole('button', { name: 'Add location', exact: true })
    .first()
    .click();
  await page.getByLabel('Search for a place', { exact: true }).fill('Dahod');
  await page
    .locator('form')
    .getByRole('button', { name: 'Search', exact: true })
    .click();
  const adds = page.locator('.results .result-action');
  await adds.nth(0).click();
  await expect(page.locator('.geolens-marker')).toHaveCount(1);
  await expect(page.locator('.results li')).toHaveCount(0);
  const search = page.getByLabel('Search for a place', { exact: true });
  await expect(search).toHaveValue('');
  await expect(search).toBeFocused();
  await search.fill('Dahod');
  await page.waitForTimeout(1200);
  await search.press('Enter');
  await expect(adds).toHaveCount(3);
  await expect(adds.nth(0)).toBeDisabled();
  await adds.nth(1).click();
  await expect(page.locator('.geolens-marker')).toHaveCount(2);
  expect(
    (await new AxeBuilder({ page }).include('.search-panel').analyze())
      .violations,
  ).toEqual([]);
  await expect(page).toHaveURL(/#new$/);
  for (const width of [
    320, 360, 390, 430, 600, 768, 820, 1024, 1280, 1440, 1920, 677,
  ]) {
    await page.setViewportSize({ width, height: width === 677 ? 430 : 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await expect(page.locator('.map-canvas')).toHaveCount(1);
    if ([390, 820, 1440].includes(width))
      await page.screenshot({
        path: `${folder}/after-search-${width}-${test.info().project.name}.png`,
      });
  }
});
