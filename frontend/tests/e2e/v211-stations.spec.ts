import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdirSync } from 'node:fs';

test.use({ serviceWorkers: 'block' });

test('keyboard navigation keeps the active suggestion visible in a long bounded station list', async ({
  page,
  context,
}) => {
  await page.clock.install();
  await context.route('**/*', (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1'
      ? route.continue()
      : route.fulfill({
          json: Array.from({ length: 20 }, (_, index) => ({
            code: `C${index}`,
            name: `Contract station ${index}`,
          })),
        }),
  );
  await page.goto('/#trains');
  await page
    .getByRole('button', { name: 'Between stations', exact: true })
    .click();
  const from = page.getByRole('combobox', { name: 'From', exact: true });
  await from.fill('Long list');
  await page.clock.runFor(1200);
  await expect(
    page
      .getByRole('listbox', { name: 'From station suggestions', exact: true })
      .getByRole('option'),
  ).toHaveCount(20);
  await from.press('ArrowUp');
  await expect(
    page.getByRole('option', { name: 'Contract station 19 C19', exact: true }),
  ).toBeInViewport();
  await from.press('Enter');
  await expect(from).toHaveValue('Contract station 19 (C19)');
});

test('open station suggestions remain accessible on phone tablet and desktop in coordinated themes', async ({
  page,
  context,
}) => {
  await page.clock.install();
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === '127.0.0.1') return route.continue();
    return url.pathname.endsWith('/search/station')
      ? route.fulfill({
          json: [
            { code: 'AAA', name: 'Contract Alpha' },
            { code: 'AAB', name: 'Contract Alpha East' },
          ],
        })
      : route.abort('blockedbyclient');
  });
  await page.goto('/#trains');
  await page
    .getByRole('button', { name: 'Between stations', exact: true })
    .click();
  mkdirSync('../docs/evidence/v211/stations', { recursive: true });
  for (const [width, theme] of [
    [320, 'dark'],
    [820, 'light'],
    [1440, 'dark'],
  ] as const) {
    await page.setViewportSize({ width, height: width === 820 ? 1180 : 900 });
    await page.getByRole('button', { name: 'Settings', exact: true }).click();
    await page
      .getByRole('combobox', { name: 'App theme', exact: true })
      .selectOption(theme);
    await page.getByRole('link', { name: 'Trains', exact: true }).click();
    if (width <= 900) {
      await page
        .getByRole('button', { name: 'Panel layout', exact: true })
        .click();
      await page
        .getByRole('button', { name: 'Expand details sheet', exact: true })
        .click();
    }
    const from = page.getByRole('combobox', { name: 'From', exact: true });
    await from.fill('Alpha');
    await from.focus();
    await page.clock.runFor(1500);
    await expect(
      page.getByRole('option', { name: 'Contract Alpha AAA', exact: true }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    expect(
      (
        await new AxeBuilder({ page })
          .include('[aria-label="Railway explorer"]')
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze()
      ).violations,
    ).toEqual([]);
    await page.screenshot({
      path: `../docs/evidence/v211/stations/suggestions-${width}-${theme}.png`,
    });
  }
});

test('station autocomplete supports keyboard and pointer choices without separate station-search controls', async ({
  page,
  context,
}) => {
  await page.clock.install();
  let submitted: unknown;
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === '127.0.0.1') return route.continue();
    if (url.pathname === '/api/v1/search/station')
      return route.fulfill({
        json: url.searchParams.get('q')?.includes('Alpha')
          ? [{ code: 'AAA', name: 'Contract Alpha' }]
          : [{ code: 'CCC', name: 'Contract Gamma' }],
      });
    if (url.pathname === '/api/v1/search/route') {
      submitted = route.request().postDataJSON();
      return route.fulfill({
        json: { from: 'AAA', to: 'CCC', date: '2026-12-28', trains: [] },
      });
    }
    return route.abort('blockedbyclient');
  });
  await page.goto('/#trains');
  await page
    .getByRole('button', { name: 'Between stations', exact: true })
    .click();
  const from = page.getByRole('combobox', { name: 'From', exact: true });
  await from.fill('Alpha');
  await page.clock.runFor(1000);
  await expect(
    page.getByRole('option', { name: 'Contract Alpha AAA', exact: true }),
  ).toBeVisible();
  await from.press('ArrowDown');
  await from.press('Enter');
  await expect(from).toHaveValue('Contract Alpha (AAA)');
  const to = page.getByRole('combobox', { name: 'To', exact: true });
  await to.fill('Gamma');
  await page.clock.runFor(1000);
  await page
    .getByRole('option', { name: 'Contract Gamma CCC', exact: true })
    .click();
  await page.getByLabel('Journey date', { exact: true }).fill('2026-12-28');
  await page.getByRole('button', { name: 'Find trains', exact: true }).click();
  await page.clock.runFor(1000);
  await expect
    .poll(() => submitted)
    .toEqual({ from: 'AAA', to: 'CCC', date: '2026-12-28' });
  await expect(
    page.getByRole('button', { name: /Search (source|destination) stations/ }),
  ).toHaveCount(0);
});

test('ambiguous places require a choice before any nearby or train enquiry and editing drops that choice', async ({
  page,
  context,
}) => {
  await page.clock.install();
  let nearbyRequests = 0,
    routeRequests = 0;
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === '127.0.0.1') return route.continue();
    if (url.hostname === 'photon.komoot.io')
      return route.fulfill({
        json: {
          type: 'FeatureCollection',
          features: [72, 73].map((lon, index) => ({
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [lon, 23] },
            properties: {
              osm_type: 'N',
              osm_id: 222 + index,
              name: 'Contract common place',
              state: index ? 'Region B' : 'Region A',
              osm_key: 'place',
              osm_value: 'city',
              country: 'India',
              countrycode: 'IN',
            },
          })),
        },
      });
    if (url.pathname.endsWith('/search/station'))
      return route.fulfill({ json: [] });
    if (url.pathname.endsWith('/stations/near')) {
      nearbyRequests++;
      return route.fulfill({
        json: { count: 0, lat: 23, lng: 72, radius_km: 25, stations: [] },
      });
    }
    if (url.pathname.endsWith('/search/route')) {
      routeRequests++;
    }
    return route.abort('blockedbyclient');
  });
  await page.goto('/#trains');
  await page
    .getByRole('button', { name: 'Between stations', exact: true })
    .click();
  await page
    .getByRole('combobox', { name: 'From', exact: true })
    .fill('Common place');
  await page.getByRole('combobox', { name: 'To', exact: true }).fill('CCC');
  await page.getByLabel('Journey date', { exact: true }).fill('2026-12-28');
  await page.getByRole('button', { name: 'Find trains', exact: true }).click();
  await page.clock.runFor(3000);
  await expect(
    page.getByRole('group', { name: 'Which place for From?', exact: true }),
  ).toBeVisible();
  expect(nearbyRequests).toBe(0);
  expect(routeRequests).toBe(0);
  await page
    .getByRole('button', { name: /Contract common place, Region A/ })
    .click();
  await page.getByRole('button', { name: 'Find trains', exact: true }).click();
  await page.clock.runFor(3000);
  await expect(page.getByText(/No eligible station found/)).toBeVisible();
  expect(nearbyRequests).toBe(1);
  expect(routeRequests).toBe(0);
  await page
    .getByRole('combobox', { name: 'From', exact: true })
    .fill('Different common place');
  await page.getByRole('button', { name: 'Find trains', exact: true }).click();
  await page.clock.runFor(3000);
  await expect(
    page.getByRole('group', { name: 'Which place for From?', exact: true }),
  ).toBeVisible();
  expect(nearbyRequests).toBe(1);
});

test('obsolete station suggestions are cancelled and Escape dismisses the current list', async ({
  page,
  context,
}) => {
  await page.clock.install();
  let held = false;
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === '127.0.0.1') return route.continue();
    if (url.pathname.endsWith('/search/station')) {
      if (url.searchParams.get('q') === 'Obsolete') {
        held = true;
        return;
      }
      return route.fulfill({
        json: [{ code: 'NEW', name: 'Current fixture' }],
      });
    }
    return route.abort('blockedbyclient');
  });
  await page.goto('/#trains');
  await page
    .getByRole('button', { name: 'Between stations', exact: true })
    .click();
  const from = page.getByRole('combobox', { name: 'From', exact: true });
  await from.fill('Obsolete');
  await page.clock.runFor(800);
  await expect.poll(() => held).toBe(true);
  await from.fill('Current');
  await page.clock.runFor(1200);
  await expect(
    page.getByRole('option', { name: 'Current fixture NEW', exact: true }),
  ).toBeVisible();
  await from.press('Escape');
  await expect(from).toHaveAttribute('aria-expanded', 'false');
  await expect(from).toHaveValue('Current');
});

test('an unselected location resolves through verified nearby coordinates and an exact destination code on explicit submit', async ({
  page,
  context,
}) => {
  await page.clock.install();
  let submitted: unknown;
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
              geometry: { type: 'Point', coordinates: [72, 23] },
              properties: {
                osm_type: 'N',
                osm_id: 111,
                name: 'Contract landmark',
                osm_key: 'place',
                osm_value: 'city',
                country: 'India',
                countrycode: 'IN',
              },
            },
          ],
        },
      });
    if (url.pathname.endsWith('/search/station'))
      return route.fulfill({
        json:
          url.searchParams.get('q')?.toUpperCase() === 'CCC'
            ? [{ code: 'CCC', name: 'Contract Gamma' }]
            : [],
      });
    if (url.pathname.endsWith('/stations/near'))
      return route.fulfill({
        json: {
          count: 1,
          lat: 23,
          lng: 72,
          radius_km: 25,
          stations: [
            {
              code: 'NEAR',
              name: 'Contract nearby',
              lat: 23.01,
              lng: 72,
              distance_km: 1.11,
              trains: 3,
            },
          ],
        },
      });
    if (url.pathname.endsWith('/search/route')) {
      submitted = route.request().postDataJSON();
      return route.fulfill({ json: { ...(submitted as object), trains: [] } });
    }
    return route.abort('blockedbyclient');
  });
  await page.goto('/#trains');
  await page
    .getByRole('button', { name: 'Between stations', exact: true })
    .click();
  await page
    .getByRole('combobox', { name: 'From', exact: true })
    .fill('Contract landmark');
  await page.getByRole('combobox', { name: 'To', exact: true }).fill('CCC');
  await page.getByLabel('Journey date', { exact: true }).fill('2026-12-28');
  await page.getByRole('button', { name: 'Find trains', exact: true }).click();
  await page.clock.runFor(5000);
  await expect
    .poll(() => submitted)
    .toEqual({ from: 'NEAR', to: 'CCC', date: '2026-12-28' });
  await expect(page.getByText(/1.1 km from Contract landmark/)).toBeVisible();
  await expect(
    page.getByRole('combobox', { name: 'From', exact: true }),
  ).toHaveValue('Contract nearby (NEAR)');
});

test('a city search offers its stations, widens to nearby terminals, and never shows foreign places', async ({
  page,
  context,
}) => {
  await page.clock.install();
  let submitted: { from?: string; to?: string } = {};
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === '127.0.0.1') return route.continue();
    if (url.pathname === '/api/v1/search/station')
      return route.fulfill({
        json: url.searchParams.get('q')?.startsWith('MAS')
          ? [{ code: 'MAS', name: 'MGR CHENNAI CENTRAL' }]
          : [
              { code: 'NDLS', name: 'NEW DELHI' },
              { code: 'DLI', name: 'DELHI' },
              { code: 'NDLS', name: 'NEW DELHI' },
            ],
      });
    if (url.pathname === '/api/v1/stations/near')
      return route.fulfill({
        json: {
          lat: Number(url.searchParams.get('lat')),
          lng: Number(url.searchParams.get('lng')),
          radius_km: 25,
          count: 1,
          stations: [
            {
              code: 'NZM',
              name: 'HAZRAT NIZAMUDDIN',
              lat: 28.588,
              lng: 77.254,
              distance_km: 7.2,
              trains: 120,
            },
          ],
        },
      });
    if (url.pathname === '/api/v1/search/route') {
      submitted = route.request().postDataJSON();
      return route.fulfill({
        json: { from: 'MAS', to: 'NZM', date: '2026-12-29', trains: [] },
      });
    }
    if (url.searchParams.get('q'))
      return route.fulfill({
        json: {
          type: 'FeatureCollection',
          features: [
            ['New York', 'US', -74.9, 42.2],
            ['Delhi', 'IN', 77.22, 28.65],
          ].map(([state, countrycode, lon, lat], i) => ({
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [lon, lat] },
            properties: {
              osm_type: 'R',
              osm_id: i + 1,
              name: 'Delhi',
              type: 'city',
              state,
              countrycode,
            },
          })),
        },
      });
    return route.abort('blockedbyclient');
  });
  await page.goto('/#trains');
  await page
    .getByRole('button', { name: 'Between stations', exact: true })
    .click();
  await page.getByRole('combobox', { name: 'From', exact: true }).fill('MAS');
  await page.getByRole('combobox', { name: 'To', exact: true }).fill('Delhi');
  await page.getByLabel('Journey date', { exact: true }).fill('2026-12-29');
  const find = page.getByRole('button', { name: 'Find trains', exact: true });
  await find.click();
  await page.clock.runFor(3000);
  const choices = page.getByRole('group', { name: 'Which station for To?' });
  await expect(choices.getByRole('button')).toHaveText([
    'DELHI DLI',
    'NEW DELHI NDLS',
    'Show all stations near this city',
  ]);
  await expect(page.getByText(/New York/)).toHaveCount(0);
  await choices
    .getByRole('button', { name: 'Show all stations near this city' })
    .click();
  await page.clock.runFor(3000);
  await page
    .getByRole('group', { name: 'Stations within 25 km of Delhi' })
    .getByRole('button', { name: /^HAZRAT NIZAMUDDIN NZM/ })
    .click();
  await expect(
    page.getByRole('combobox', { name: 'To', exact: true }),
  ).toHaveValue('HAZRAT NIZAMUDDIN (NZM)');
  await find.click();
  await page.clock.runFor(3000);
  await expect(page.getByText(/No trains found/)).toBeVisible();
  expect(submitted).toMatchObject({ from: 'MAS', to: 'NZM' });
});
