import { initialWorkspace } from '../../src/domain/workspace';
import { openMapActions, sizeTaskSheet } from '../task-navigation';
import { openTask } from '../task-navigation';
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const tile =
  '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#e7ede1"/></svg>';

async function navigate(page: Page, name: 'New pin' | 'Maps' | 'Layers') {
  await openTask(page, name);
}
test.beforeEach(async ({ page }) => {
  await page.route('https://tile.openstreetmap.org/**', (r) =>
    r.fulfill({ contentType: 'image/svg+xml', body: tile }),
  );
  await page.route('https://photon.komoot.io/**', (r) =>
    r.fulfill({ json: { type: 'FeatureCollection', features: [] } }),
  );
});
async function point(page: Page, name: string, lat: string, lon: string) {
  await navigate(page, 'New pin');
  await page.getByRole('button', { name: 'Coordinates', exact: true }).click();
  await page.getByLabel('Point name').fill(name);
  await page.getByLabel('Latitude', { exact: true }).fill(lat);
  await page.getByLabel('Longitude', { exact: true }).fill(lon);
  await page.getByRole('button', { name: 'Add point', exact: true }).click();
}

test('custom coordinates reject invalid input, edit, reorder, drop and clear through keyboard-safe dialog', async ({
  page,
}) => {
  await page.goto('/');
  await navigate(page, 'New pin');
  await point(page, 'Invalid', '91', '0');
  await expect(page.getByRole('alert')).toContainText('decimal latitude');
  await expect(page.getByTestId('location-card')).toHaveCount(0);
  await point(page, 'North', '25', '72');
  await point(page, 'South', '20', '73');
  await point(page, 'Same coordinate', '25', '72');
  await expect(page.getByRole('alert')).toContainText('already exists');
  await navigate(page, 'Maps');
  await page
    .getByLabel('Actions and coordinates for South', { exact: true })
    .click();
  await page.getByRole('button', { name: 'Edit South', exact: true }).click();
  await page.getByLabel('Point name').fill('Southern point');
  await page.getByLabel('Latitude', { exact: true }).fill('19');
  await page.getByRole('button', { name: 'Save point', exact: true }).click();
  await navigate(page, 'Maps');
  await page
    .getByRole('button', { name: 'Move Southern point up', exact: true })
    .click();
  await expect(page.getByTestId('location-card').first()).toContainText(
    'Southern point',
  );
  await page.getByLabel('Arrange by').selectOption('north');
  await expect(page.getByTestId('location-card').first()).toContainText(
    'North',
  );
  await navigate(page, 'New pin');
  await page.getByRole('button', { name: 'Drop a pin', exact: true }).click();
  await page
    .getByRole('region', { name: 'Interactive geographical map' })
    .click({ position: { x: 230, y: 200 } });
  await navigate(page, 'Maps');
  await expect(page.getByTestId('location-card')).toHaveCount(3);
  await page
    .getByLabel('Actions and coordinates for North', { exact: true })
    .click();
  await page.getByRole('button', { name: 'Remove North', exact: true }).click();
  await expect(page.locator('.geolens-marker')).toHaveCount(2);
  await page.getByRole('button', { name: 'Clear all', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('location-card')).toHaveCount(2);
  await page.getByRole('button', { name: 'Clear all', exact: true }).click();
  await page
    .getByRole('button', { name: 'Confirm clear', exact: true })
    .click();
  await expect(page.getByTestId('location-card')).toHaveCount(0);
});

test('search failures, empty results, ambiguity and stale responses remain visible and safe', async ({
  page,
}) => {
  let reject = false;
  await page.route('https://photon.komoot.io/**', async (r) => {
    if (reject) return r.fulfill({ status: 503, body: 'Unavailable' });
    await new Promise((resolve) => setTimeout(resolve, 250));
    return r.fulfill({ json: { type: 'FeatureCollection', features: [] } });
  });
  await page.goto('/');
  await navigate(page, 'New pin');
  await page.getByLabel('Search for a place').fill('Not found');
  await page
    .locator('form')
    .getByRole('button', { name: 'Search', exact: true })
    .click();
  await expect(page.getByText(/No results found/)).toBeVisible();
  reject = true;
  await page.waitForTimeout(1200); // Exercise real provider spacing without making network calls.
  await page.getByLabel('Search for a place').fill('Failure');
  await page
    .locator('form')
    .getByRole('button', { name: 'Search', exact: true })
    .click();
  await expect(page.getByText(/Search unavailable \(503\)/)).toBeVisible();
  reject = false;
  await page.waitForTimeout(1200);
  await page.getByLabel('Search for a place').fill('Old query');
  await page
    .locator('form')
    .getByRole('button', { name: 'Search', exact: true })
    .click();
  await page.getByLabel('Search for a place').fill('Changed query');
  await page.waitForTimeout(350);
  await expect(page.getByText(/No results found/)).toHaveCount(0);
  await expect(page.getByTestId('location-card')).toHaveCount(0);
});

test('pasted list never searches automatically and confirms every ambiguous match', async ({
  page,
}) => {
  let calls = 0;
  await page.route('https://photon.komoot.io/**', (r) => {
    calls++;
    return r.fulfill({
      json: {
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [-89, 40] },
            properties: {
              osm_type: 'N',
              osm_id: 1,
              name: 'Springfield',
              osm_value: 'city',
              state: 'Illinois',
              country: 'United States',
              countrycode: 'us',
            },
          },
          {
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [-72, 42] },
            properties: {
              osm_type: 'N',
              osm_id: 2,
              name: 'Springfield',
              osm_value: 'city',
              state: 'Massachusetts',
              country: 'United States',
              countrycode: 'us',
            },
          },
        ],
      },
    });
  });
  await page.goto('/');
  await navigate(page, 'New pin');
  await page.getByRole('button', { name: 'Paste list', exact: true }).click();
  await page.getByLabel('Paste your places').fill('Springfield\nMumbai');
  await page.getByRole('button', { name: 'Prepare list', exact: true }).click();
  expect(calls).toBe(0);
  await page.getByRole('button', { name: 'Search next', exact: true }).click();
  await expect(
    page.getByRole('button', { name: /Add Springfield/ }),
  ).toHaveCount(2);
  await expect(page.getByTestId('location-card')).toHaveCount(0);
  await page
    .getByRole('button', { name: /Add Springfield, Massachusetts/ })
    .click();
  await expect(page.getByText('Reviewing 2 of 2: Mumbai')).toBeVisible();
  expect(calls).toBe(1);
  await page
    .getByRole('button', { name: 'Skip this item', exact: true })
    .click();
  await expect(
    page.getByText('List complete · 2 items reviewed'),
  ).toBeVisible();
});

test('country boundaries toggle independently, Gujarat is available and unsupported foreign states fall back explicitly', async ({
  page,
}) => {
  await page.route('https://photon.komoot.io/**', (r) =>
    r.fulfill({
      json: {
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [79, 22] },
            properties: {
              osm_type: 'R',
              osm_id: 100,
              name: 'India',
              osm_value: 'country',
              country: 'India',
              countrycode: 'in',
            },
          },
          {
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [72, 23] },
            properties: {
              osm_type: 'R',
              osm_id: 101,
              name: 'Gujarat',
              osm_value: 'state',
              country: 'India',
              countrycode: 'in',
            },
          },
          {
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [145, -22] },
            properties: {
              osm_type: 'R',
              osm_id: 102,
              name: 'Queensland',
              osm_value: 'state',
              country: 'Australia',
              countrycode: 'au',
            },
          },
        ],
      },
    }),
  );
  await page.goto('/');
  await navigate(page, 'New pin');
  await page.getByLabel('Search for a place').fill('India');
  await page
    .locator('form')
    .getByRole('button', { name: 'Search', exact: true })
    .click();
  await page.getByRole('button', { name: 'Add India, ', exact: true }).click();
  await expect(
    page.locator('.leaflet-country-context-pane canvas'),
  ).toHaveCount(1);
  await page.getByLabel('Search for a place').fill('India');
  await page.waitForTimeout(1200);
  await page
    .locator('form')
    .getByRole('button', { name: 'Search', exact: true })
    .click();
  const indianGeometry = page.waitForResponse('**/data/india-adm1.geojson');
  await page.getByRole('button', { name: /Add Gujarat/ }).click();
  expect((await indianGeometry).ok()).toBe(true);
  await expect(page.getByText(/No bundled boundary: Gujarat/)).toHaveCount(0);
  await page.getByLabel('Search for a place').fill('India');
  await page.waitForTimeout(1200);
  await page
    .locator('form')
    .getByRole('button', { name: 'Search', exact: true })
    .click();
  await page.getByRole('button', { name: /Add Queensland/ }).click();
  await expect(page.getByText(/No bundled boundary: Queensland/)).toBeVisible();
  await openTask(page, 'Settings');
  await page.getByText('Map appearance', { exact: true }).click();
  await page.getByLabel('Show country boundaries').uncheck();
  await expect(page.getByText(/No bundled boundary: Queensland/)).toHaveCount(
    0,
  );
  await expect(page.locator('.geolens-marker')).toHaveCount(3);
});

test('tile failure and corrupt persisted data recover with explicit warnings', async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem('geolens.workspace.v1', '{corrupt'),
  );
  await page.route('https://tile.openstreetmap.org/**', (r) => r.abort());
  await page.goto('/');
  await navigate(page, 'New pin');
  await expect(page.getByText(/The saved map is invalid/)).toBeVisible();
  await expect(page.getByText(/Some map tiles could not load/)).toBeVisible();
  await page.getByRole('button', { name: 'Try five Indian cities' }).click();
  await expect(page.getByTestId('location-card')).toHaveCount(5);
});

test('mobile controls, expanded view and populated desktop meet automated accessibility checks', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');
  await navigate(page, 'New pin');
  await page.getByRole('button', { name: 'Try five Indian cities' }).click();
  await page.getByRole('button', { name: 'Dismiss notification' }).click();
  await openMapActions(page);
  await page
    .getByLabel('Places outside groups: how they are joined')
    .selectOption('hull');
  await page.keyboard.press('Escape');
  await openTask(page, 'Settings');
  await page.getByText('Map appearance', { exact: true }).click();
  await page
    .getByRole('combobox', { name: 'Basemap', exact: true })
    .selectOption('grid');
  await expect(page.locator('.geolens-marker')).toHaveCount(5);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await navigate(page, 'New pin');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await navigate(page, 'Maps');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page
    .getByRole('heading', { name: 'Find a place', exact: true })
    .click();
  await page.screenshot({
    path: '../docs/evidence/v211/regression/redesign/desktop.png',
    fullPage: true,
  });
  await page
    .getByRole('button', { name: 'Hide task panel', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Show task panel', exact: true }),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Show task panel', exact: true })
    .click();
  await openMapActions(page);
  await page.getByRole('button', { name: 'Expand map', exact: true }).click();
  await expect(
    page
      .getByRole('region', { name: 'Map exploration', exact: true })
      .getByRole('button', { name: 'Exit expanded', exact: true }),
  ).toBeVisible();
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 375, height: 900 });
  const sheet = page.getByRole('complementary', { name: 'Map panel' });
  await sizeTaskSheet(page, 'Expand details sheet');
  await expect(sheet).toHaveAttribute('data-sheet', 'expanded');
  await sizeTaskSheet(page, 'Minimize details sheet');
  await expect(sheet).toHaveAttribute('data-sheet', 'peek');
  await openMapActions(page);
  await page.getByRole('button', { name: 'Fit places', exact: true }).click();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page
    .getByRole('heading', { name: 'Find a place', exact: true })
    .click();
  await page.screenshot({
    path: '../docs/evidence/v211/regression/redesign/mobile.png',
    fullPage: true,
  });
});

test('initialization errors preserve the usable location controls', async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.ResizeObserver = class {
      constructor() {
        throw new Error('Synthetic initialization failure');
      }
    } as unknown as typeof ResizeObserver;
  });
  await page.goto('/');
  await navigate(page, 'New pin');
  await expect(
    page.getByText(/interactive map could not initialize/),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Try five Indian cities' }).click();
  await expect(page.getByTestId('location-card')).toHaveCount(5);
});

test('dateline fit keeps markers together and camera restoration preserves an explicit focus', async ({
  page,
}) => {
  await page.goto('/');
  await navigate(page, 'New pin');
  await point(page, 'Fiji', '-17', '179');
  await point(page, 'Samoa', '-14', '-171');
  await openMapActions(page);
  await page.getByRole('button', { name: 'Fit places', exact: true }).click();
  const bounds = await page
    .getByRole('region', { name: 'Interactive geographical map' })
    .boundingBox();
  for (const marker of await page.locator('.geolens-marker').all()) {
    const box = await marker.boundingBox();
    expect(box!.x).toBeGreaterThan(bounds!.x);
    expect(box!.x + box!.width).toBeLessThan(bounds!.x + bounds!.width);
  }
  await navigate(page, 'Maps');
  await page.getByRole('button', { name: 'Focus Fiji', exact: true }).click();
  await expect
    .poll(async () =>
      page.evaluate(
        () => JSON.parse(localStorage.getItem('geolens.workspace.v1')!).camera,
      ),
    )
    .toEqual({ lat: -17, lon: 179, zoom: 10 });
  const camera = await page.evaluate(
    () => JSON.parse(localStorage.getItem('geolens.workspace.v1')!).camera,
  );
  await page.reload();
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem('geolens.workspace.v1')!).camera,
    ),
  ).toEqual(camera);
});

test('untrusted place names remain text and unavailable storage is reported', async ({
  page,
}) => {
  const name =
    '<img src=x onerror="document.body.dataset.compromised=1"> Unsafe';
  await page.addInitScript(() => {
    Object.defineProperty(Storage.prototype, 'setItem', {
      value() {
        throw new DOMException('Synthetic quota error', 'QuotaExceededError');
      },
    });
  });
  await page.route('https://photon.komoot.io/**', (r) =>
    r.fulfill({
      json: {
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [72, 23] },
            properties: { osm_type: 'N', osm_id: 900, name, osm_value: 'city' },
          },
        ],
      },
    }),
  );
  await page.goto('/');
  await navigate(page, 'New pin');
  await expect(page.getByText(/This map could not be saved/)).toBeVisible();
  await page.getByLabel('Search for a place').fill('Unsafe');
  await page
    .locator('form')
    .getByRole('button', { name: 'Search', exact: true })
    .click();
  await page.getByRole('button', { name: /Add .*Unsafe/ }).click();
  await expect(page.getByTestId('location-card')).toContainText(name);
  expect(
    await page.locator('body').getAttribute('data-compromised'),
  ).toBeNull();
  await expect(page.locator('.place-label img')).toHaveCount(0);
});

test('all modes and appearance toggles synchronize with markers and persist; reset is explicit', async ({
  page,
}) => {
  await page.goto('/');
  await navigate(page, 'New pin');
  await page.getByRole('button', { name: 'Try five Indian cities' }).click();
  await openMapActions(page);
  for (const name of [
    'Connected path',
    'Closed shape',
    'Every pair joined',
    'Outline around all',
    'Markers only',
  ]) {
    const control = page.getByLabel(
      'Places outside groups: how they are joined',
    );
    await control.selectOption({ label: name });
    await expect(control.locator('option:checked')).toHaveText(name);
  }
  await openTask(page, 'Settings');
  await page.getByText('Map appearance', { exact: true }).click();
  await page.getByLabel('Show place labels').uncheck();
  await expect(page.locator('.place-label')).toHaveCount(0);
  await page.getByLabel('Show markers', { exact: true }).uncheck();
  await expect(page.locator('.geolens-marker')).toHaveCount(0);
  await page.getByLabel('Fill valid closed shapes').uncheck();
  await page.getByLabel('Line width', { exact: true }).focus();
  await page.keyboard.press('ArrowRight');
  for (const label of ['Marker color', 'Line color'])
    await page.getByLabel(label, { exact: true }).evaluate((el) => {
      const input = el as HTMLInputElement;
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )!.set!.call(input, '#446688');
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
  await expect
    .poll(async () =>
      page.evaluate(
        () =>
          JSON.parse(localStorage.getItem('geolens.workspace.v1')!).settings
            .lineColor,
      ),
    )
    .toBe('#446688');
  await page.reload();
  await expect(page.locator('.geolens-marker')).toHaveCount(0);
  await openTask(page, 'Settings');
  await page.getByText('Map appearance', { exact: true }).click();
  await expect(page.getByLabel('Line width', { exact: true })).toHaveValue('6');
  await page
    .getByRole('button', { name: 'Reset visualization settings', exact: true })
    .click();
  await expect(page.locator('.geolens-marker')).toHaveCount(5);
  await expect(page.locator('.place-label')).toHaveCount(5);
  await page.getByRole('button', { name: 'Reset map', exact: true }).click();
  await page
    .getByRole('button', { name: 'Confirm reset', exact: true })
    .click();
  await navigate(page, 'Maps');
  await expect(page.getByTestId('location-card')).toHaveCount(0);
});

test('switching entry panels preserves the query cache and request safeguards', async ({
  page,
}) => {
  let calls = 0;
  await page.route('https://photon.komoot.io/**', (r) => {
    calls++;
    return r.fulfill({ json: { type: 'FeatureCollection', features: [] } });
  });
  await page.goto('/');
  await navigate(page, 'New pin');
  await page.getByLabel('Search for a place').fill('Ahmedabad');
  await page
    .locator('form')
    .getByRole('button', { name: 'Search', exact: true })
    .click();
  await expect(page.getByText(/No results found/)).toBeVisible();
  await page.getByRole('button', { name: 'Coordinates', exact: true }).click();
  await page
    .getByRole('group', { name: 'Add places' })
    .getByRole('button', { name: 'Search', exact: true })
    .click();
  await page.getByLabel('Search for a place').fill('Ahmedabad');
  await page
    .locator('form')
    .getByRole('button', { name: 'Search', exact: true })
    .click();
  await expect(page.getByText(/No results found/)).toBeVisible();
  expect(calls).toBe(1);
});

test('provider configuration is resolved before any default tile or search request', async ({
  page,
}) => {
  let release = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  let external = 0;
  await page.route('**/config.json', async (r) => {
    await gate;
    return r.fulfill({
      json: {
        photonUrl: 'https://photon.komoot.io/api/',
        tileUrl: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      },
    });
  });
  await page.route('https://tile.openstreetmap.org/**', (r) => {
    external++;
    return r.fulfill({ contentType: 'image/svg+xml', body: tile });
  });
  await page.goto('/');
  await navigate(page, 'New pin');
  await expect(
    page.getByText('Loading search provider…', { exact: true }),
  ).toBeVisible();
  expect(external).toBe(0);
  release();
  await expect(page.getByLabel('Search for a place')).toBeVisible();
  await expect.poll(() => external).toBeGreaterThan(0);
});

test.use({ serviceWorkers: 'block' });

test('tiles that finish empty without an error event are reported, not loading forever', async ({
  page,
}) => {
  const workspace = initialWorkspace();
  workspace.settings.theme = 'standard';
  await page.route('**/*', (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1'
      ? route.continue()
      : route.abort('blockedbyclient'),
  );
  // WebKit sends no event for a cancelled image; hide it here so every engine behaves that way.
  await page.addInitScript((value) => {
    localStorage.setItem('geolens.workspace.v1', JSON.stringify(value));
    window.addEventListener(
      'error',
      (event) => {
        if (event.target instanceof HTMLImageElement)
          event.stopImmediatePropagation();
      },
      true,
    );
  }, workspace);
  await page.goto('/');
  await expect(page.getByText(/Some map tiles could not load/)).toBeVisible();
  await expect(page.getByText('Loading map tiles…')).toHaveCount(0);
});
