import { openMapActions } from '../task-navigation';
import { openTask } from '../task-navigation';
import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { mkdirSync, writeFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { initialWorkspace } from '../../src/domain/workspace';
import {
  SYNTHETIC_CATALOG_VERSION,
  SYNTHETIC_PROVIDER_ID,
} from '../../src/features/railway/catalog';

function artifact(name: string) {
  const project = test.info().project.name;
  const folder = `../docs/evidence/redesign/multilayer${['firefox', 'webkit'].includes(project) ? '/' + project : ''}`;
  mkdirSync(folder, { recursive: true });
  return `${folder}/${name}`;
}

test.beforeEach(async ({ context }) => {
  await context.route('**/*', (r) =>
    ['127.0.0.1', 'localhost'].includes(new URL(r.request().url()).hostname)
      ? r.continue()
      : r.abort('blockedbyclient'),
  );
});
function workspace() {
  const w = initialWorkspace();
  w.settings.theme = 'grid';
  w.places = [
    ['a', 72, 23],
    ['b', 73, 23],
    ['c', 72.5, 24],
  ].map(([id, lon, lat], i) => ({
    id: String(id),
    name: String(id),
    lat: Number(lat),
    lon: Number(lon),
    kind: 'custom',
    admin: '',
    countryCode: '',
    custom: true,
    sequence: i,
  }));
  w.groups = [
    {
      id: 'group-blue',
      name: 'Blue',
      color: '#2255aa',
      visible: true,
      pointIds: ['a', 'b', 'c'],
      mode: 'shape',
    },
  ];
  w.groupSchemaVersion = 2;
  return w;
}
function withTrains() {
  const w = workspace();
  w.railwaySchemaVersion = 1;
  w.railwayLayers = [
    {
      id: 'loop-layer',
      providerId: SYNTHETIC_PROVIDER_ID,
      catalogVersion: SYNTHETIC_CATALOG_VERSION,
      serviceId: 'synthetic:loop',
      fromSequence: 1,
      toSequence: 4,
      color: '#147d70',
      visible: true,
      accuracyLevel: 2,
    },
    {
      id: 'coast-layer',
      providerId: SYNTHETIC_PROVIDER_ID,
      catalogVersion: SYNTHETIC_CATALOG_VERSION,
      serviceId: 'synthetic:coast',
      fromSequence: 1,
      toSequence: 3,
      color: '#7755bb',
      visible: true,
      accuracyLevel: 2,
    },
  ];
  return w;
}
test('mixed1000point20group3train workload preserves unrelated layers during a train update', async ({
  page,
  browser,
}) => {
  test.setTimeout(90000);
  const w = withTrains();
  w.places = Array.from({ length: 1000 }, (_, i) => {
    const cluster = Math.floor(i / 50),
      angle = ((i % 50) * Math.PI) / 25;
    return {
      id: `p${i}`,
      name: `Mixed fixture point ${i}`,
      lat: 20 + cluster * 0.2 + 0.05 * Math.sin(angle),
      lon: 70 + cluster * 0.2 + 0.05 * Math.cos(angle),
      kind: 'custom',
      admin: 'Synthetic mixed fixture',
      countryCode: '',
      custom: true,
      sequence: i,
    };
  });
  w.groups = Array.from({ length: 20 }, (_, i) => ({
    id: `g${i}`,
    name: `Group ${i}`,
    color: i % 2 ? '#dd6655' : '#2255aa',
    visible: true,
    pointIds: w.places.slice(i * 50, i * 50 + 50).map((p) => p.id),
    mode: i % 2 ? ('path' as const) : ('hull' as const),
  }));
  w.railwayLayers!.push({
    ...w.railwayLayers![1],
    id: 'return-layer',
    serviceId: 'synthetic:return',
    color: '#a56413',
  });
  await page.addInitScript(
    (w) => localStorage.setItem('geolens.workspace.v1', JSON.stringify(w)),
    w,
  );
  const start = performance.now();
  await page.goto('/#map');
  await expect(page.locator('.geolens-marker')).toHaveCount(1003);
  const restoreMs = performance.now() - start;
  const geo = await page
      .locator('path[stroke="#2255aa"]')
      .first()
      .elementHandle(),
    otherTrain = await page
      .locator('path[stroke="#7755bb"]')
      .first()
      .elementHandle(),
    marker = await page
      .locator('.geolens-marker:not(.railway-marker)')
      .first()
      .elementHandle();
  await openTask(page, 'Search');
  await trains(page);
  const editStart = performance.now();
  await page
    .getByLabel('Selected train color', { exact: true })
    .fill('#b84b33');
  await expect(page.locator('path[stroke="#b84b33"]')).toHaveCount(2);
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );
  const colorMs = performance.now() - editStart;
  expect(await geo!.evaluate((el) => el.isConnected)).toBe(true);
  expect(await otherTrain!.evaluate((el) => el.isConnected)).toBe(true);
  expect(await marker!.evaluate((el) => el.isConnected)).toBe(true);
  writeFileSync(
    artifact('mixed-performance.json'),
    JSON.stringify(
      {
        method:
          'One production-browser fixture run; includes automation, local dataset loading and paint; not real-device/field metrics',
        browser: browser.version(),
        platform: process.platform,
        node: process.version,
        locations: 1000,
        groups: 20,
        trains: 3,
        sharedTrainStationMarkers: 3,
        restoreMs,
        colorMs,
        unrelatedGroupGeometryRetained: true,
        unrelatedTrainGeometryRetained: true,
        geographicalMarkerIdentityRetained: true,
      },
      null,
      2,
    ),
  );
  expect(restoreMs).toBeLessThan(10000);
  expect(colorMs).toBeLessThan(5000);
  await expect(page.locator('.map-canvas')).toHaveCount(1);
});
async function trains(page: import('@playwright/test').Page) {
  await page
    .getByRole('combobox', { name: 'Search for', exact: true })
    .selectOption('trains');
}

test('number/name search adds independent trains alongside groups, with shared stations and reference-only restoration', async ({
  page,
}) => {
  let requests = 0;
  await page.route('**/data/railway-synthetic.json', (r) => {
    requests++;
    return r.continue();
  });
  await page.addInitScript((w) => {
    if (!localStorage.getItem('geolens.workspace.v1'))
      localStorage.setItem('geolens.workspace.v1', JSON.stringify(w));
  }, workspace());
  await page.goto('/#new');
  await trains(page);
  expect(requests).toBe(0);
  await page
    .getByRole('checkbox', {
      name: 'Use fictional train data for search',
      exact: true,
    })
    .check();
  await expect(
    page.getByText('SYNTHETIC — FICTIONAL DATA ONLY.', { exact: true }),
  ).toBeVisible();
  await page
    .getByRole('textbox', { name: 'Train number or name', exact: true })
    .fill('90001');
  await page
    .getByRole('button', { name: 'Search trains', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: /^Add Synthetic/ }),
  ).toHaveCount(2);
  await page
    .getByRole('button', {
      name: 'Add Synthetic Loop Demonstration 90001 · 1–4',
      exact: true,
    })
    .click();
  await expect(page.locator('.railway-marker')).toHaveCount(2);
  await page
    .getByRole('button', {
      name: 'Add Synthetic Coast Demonstration 90001 · 1–3',
      exact: true,
    })
    .click();
  await expect(page.locator('.railway-marker')).toHaveCount(3);
  await expect(
    page.locator('.geolens-marker:not(.railway-marker)'),
  ).toHaveCount(3);
  await expect(page.locator('.railway-label')).toHaveCount(0);
  await expect(page.locator('path[stroke="#147d70"]')).toHaveCount(2);
  await expect(page.locator('path[stroke="#7755bb"]')).toHaveCount(2);
  await expect(page.locator('path[stroke="#2255aa"]')).toHaveCount(3);
  expect(
    await page
      .locator('path[stroke="#147d70"]')
      .first()
      .getAttribute('stroke-dasharray'),
  ).not.toBe(
    await page
      .locator('path[stroke="#7755bb"]')
      .first()
      .getAttribute('stroke-dasharray'),
  );
  await expect(
    page.locator(
      '.railway-marker[aria-label*="SYN_A"][aria-label*="Loop"][aria-label*="Coast"]',
    ),
  ).toHaveCount(1);
  const retained = await page
    .locator('path[stroke="#147d70"]')
    .first()
    .elementHandle();
  await page
    .getByLabel('Selected train color', { exact: true })
    .fill('#b84b33');
  await expect(page.locator('path[stroke="#b84b33"]')).toHaveCount(2);
  expect(await retained!.evaluate((el) => el.isConnected)).toBe(true);
  await page
    .getByRole('combobox', {
      name: 'Selected train route accuracy',
      exact: true,
    })
    .selectOption('1');
  await expect(page.locator('path[stroke="#b84b33"]')).toHaveCount(0);
  await expect(page.locator('.railway-marker')).toHaveCount(3);
  await page
    .getByRole('combobox', {
      name: 'Selected train route accuracy',
      exact: true,
    })
    .selectOption('2');
  await expect(page.locator('path[stroke="#b84b33"]')).toHaveCount(2);
  await page
    .getByRole('checkbox', { name: /^Compare train Synthetic Loop/ })
    .check();
  await page
    .getByRole('checkbox', { name: /^Compare train Synthetic Coast/ })
    .check();
  await expect(page.getByText(/Common scheduled station IDs:/)).toContainText(
    'SYN:A, SYN:B',
  );
  await page
    .getByRole('checkbox', { name: /^Synthetic Loop Demonstration/ })
    .uncheck();
  await expect(page.locator('path[stroke="#147d70"]')).toHaveCount(0);
  await expect(page.locator('.railway-marker')).toHaveCount(3);
  await page
    .getByRole('checkbox', { name: /^Synthetic Loop Demonstration/ })
    .check();
  await expect(page.locator('path[stroke="#147d70"]')).toHaveCount(2);
  const station = page.locator('.railway-marker[aria-label*="SYN_A"]');
  await station.focus();
  await page.keyboard.press('Enter');
  await expect(
    page.getByRole('region', {
      name: 'Selected railway station details',
      exact: true,
    }),
  ).toContainText('SYN:A');
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  await nav.getByRole('link', { name: 'Saved', exact: true }).click();
  await page
    .getByRole('button', { name: 'Save current workspace', exact: true })
    .click();
  const waiting = page.waitForEvent('download');
  await page
    .getByRole('button', { name: 'Export workspace JSON', exact: true })
    .click();
  const downloaded = await waiting;
  const exported = JSON.parse(
    await readFile((await downloaded.path())!, 'utf-8'),
  );
  expect(exported.workspace.railwayLayers).toHaveLength(2);
  expect(JSON.stringify(exported.workspace.railwayLayers)).not.toContain(
    'arrivalMinutes',
  );
  expect(exported.workspace.groups).toHaveLength(1);
  await page.reload();
  await expect(page.locator('.railway-marker')).toHaveCount(3);
  await expect(page.locator('path[stroke="#b84b33"]')).toHaveCount(2);
  await expect(page.locator('.map-canvas')).toHaveCount(1);
  await nav.getByRole('link', { name: 'Layers', exact: true }).click();
  await page.getByText(/Indian states & union territories/).click();
  await page.getByLabel('Gujarat', { exact: true }).check();
  await expect(
    page.locator('.leaflet-region-outlines-pane canvas'),
  ).toBeVisible();
  await nav.getByRole('link', { name: 'Workspace', exact: true }).click();
  await openMapActions(page);
  await page
    .getByRole('button', { name: 'Fit all visible layers', exact: true })
    .click();
  await expect(page.locator('.railway-marker')).toHaveCount(3);
  mkdirSync('../docs/evidence/redesign/multilayer', { recursive: true });
  await page.screenshot({
    path: artifact('groups-trains-boundary-desktop.png'),
  });
});
test('unavailable catalog references preserve geographical data without substituting a timetable', async ({
  page,
}) => {
  const w = withTrains();
  w.railwayLayers![0].catalogVersion = 'unavailable-old-catalog';
  w.railwayLayers = w.railwayLayers!.slice(0, 1);
  await page.addInitScript(
    (w) => localStorage.setItem('geolens.workspace.v1', JSON.stringify(w)),
    w,
  );
  await page.goto('/#new');
  await trains(page);
  await expect(
    page.getByText(
      'Dataset/version unavailable. The reference and style are preserved; no fallback to a different timetable.',
      { exact: true },
    ),
  ).toBeVisible();
  await expect(page.locator('.railway-marker')).toHaveCount(0);
  await expect(
    page.locator('.geolens-marker:not(.railway-marker)'),
  ).toHaveCount(3);
});
test('untrusted station labels render as text in controls and map tooltips', async ({
  page,
}) => {
  const raw = JSON.parse(
    await readFile('tests/fixtures/railway-synthetic.json', 'utf-8'),
  );
  const label = 'Synthetic <img src=x onerror=globalThis.__railXss=true> Alpha';
  for (const service of raw)
    for (const station of service.stations)
      if (station.id === 'SYN:A') station.name = label;
  await page.route('**/data/railway-synthetic.json', (r) =>
    r.fulfill({ json: raw }),
  );
  await page.goto('/#new');
  await trains(page);
  await page
    .getByRole('checkbox', {
      name: 'Use fictional train data for search',
      exact: true,
    })
    .check();
  await page
    .getByRole('textbox', { name: 'Train number or name', exact: true })
    .fill('loop');
  await page
    .getByRole('button', { name: 'Search trains', exact: true })
    .click();
  await page.getByRole('button', { name: /^Add Synthetic Loop/ }).click();
  await expect(page.locator('.railway-marker')).toHaveCount(2);
  await expect(page.locator('.railway-marker img')).toHaveCount(0);
  expect(
    await page.evaluate(
      () => !!(globalThis as unknown as Record<string, unknown>).__railXss,
    ),
  ).toBe(false);
});
test('canonical station search respects loop occurrences, reverse order, empty matches and overnight details', async ({
  page,
}) => {
  await page.goto('/#new');
  await trains(page);
  await page
    .getByRole('checkbox', {
      name: 'Use fictional train data for search',
      exact: true,
    })
    .check();
  await page
    .getByRole('combobox', { name: 'Train search method', exact: true })
    .selectOption('stations');
  const from = page.getByRole('combobox', {
      name: 'Source railway station',
      exact: true,
    }),
    to = page.getByRole('combobox', {
      name: 'Destination railway station',
      exact: true,
    });
  await from.selectOption('SYN:A');
  await to.selectOption('SYN:A');
  await page
    .getByRole('button', { name: 'Search trains', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: /^Add Synthetic/ }),
  ).toHaveCount(1);
  await page
    .getByRole('button', {
      name: 'Add Synthetic Loop Demonstration 90001 · 1–3',
      exact: true,
    })
    .click();
  await page
    .getByText('Stops and station timetable details', { exact: true })
    .click();
  await expect(page.getByText(/Arrival D\+1 00:10/)).toBeVisible();
  await from.selectOption('SYN:C');
  await to.selectOption('SYN:B');
  await page
    .getByRole('button', { name: 'Search trains', exact: true })
    .click();
  await expect(
    page.getByText(
      'No synthetic services match this request. Real services were not searched.',
      { exact: true },
    ),
  ).toBeVisible();
  await from.selectOption('SYN:B');
  await to.selectOption('SYN:A');
  await page
    .getByRole('button', { name: 'Search trains', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: /^Add Synthetic/ }),
  ).toHaveCount(2);
  await page
    .getByRole('combobox', { name: 'Train search method', exact: true })
    .selectOption('train');
  const input = page.getByRole('textbox', {
    name: 'Train number or name',
    exact: true,
  });
  await input.fill('RETURN');
  await page
    .getByRole('button', { name: 'Search trains', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: /^Add Synthetic Return/ }),
  ).toHaveCount(1);
  await input.fill('not a service');
  await expect(
    page.getByRole('button', { name: /^Add Synthetic/ }),
  ).toHaveCount(0);
});
test('local provider failures show retry and place search remains available', async ({
  page,
}) => {
  let count = 0;
  const catalog = await readFile(
    'tests/fixtures/railway-synthetic.json',
    'utf-8',
  );
  await page.route('**/data/railway-synthetic.json', async (r) => {
    count++;
    if (count === 1) await r.fulfill({ status: 503, body: 'Unavailable' });
    else await r.fulfill({ contentType: 'application/json', body: catalog });
  });
  await page.goto('/#new');
  await trains(page);
  await page
    .getByRole('checkbox', {
      name: 'Use fictional train data for search',
      exact: true,
    })
    .check();
  await expect(
    page
      .getByRole('alert')
      .filter({ hasText: /Synthetic railway data could not load/ }),
  ).toBeVisible();
  expect(count).toBe(1);
  await page
    .getByRole('button', { name: 'Retry railway data', exact: true })
    .click();
  await page
    .getByRole('textbox', { name: 'Train number or name', exact: true })
    .fill('Loop');
  await expect(
    page.getByRole('button', { name: 'Search trains', exact: true }),
  ).toBeEnabled();
  await page
    .getByRole('button', { name: 'Search trains', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: /^Add Synthetic Loop/ }),
  ).toHaveCount(1);
  expect(count).toBe(2);
  await page
    .getByRole('combobox', { name: 'Search for', exact: true })
    .selectOption('places');
  await expect(
    page.getByRole('button', { name: 'Coordinates', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: /^Add Synthetic/ }),
  ).toHaveCount(0);
});
test('a delayed catalog response cannot reopen a replaced search context', async ({
  page,
}) => {
  const catalog = await readFile(
    'tests/fixtures/railway-synthetic.json',
    'utf-8',
  );
  let release = () => {},
    finished = false;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/data/railway-synthetic.json', async (route) => {
    await gate;
    await route.fulfill({ contentType: 'application/json', body: catalog });
    finished = true;
  });
  await page.goto('/#new');
  await trains(page);
  await page
    .getByRole('checkbox', {
      name: 'Use fictional train data for search',
      exact: true,
    })
    .check();
  await expect(
    page.getByText('Loading synthetic railway catalog…', { exact: true }),
  ).toBeVisible();
  await page
    .getByRole('combobox', { name: 'Search for', exact: true })
    .selectOption('places');
  release();
  await expect.poll(() => finished).toBe(true);
  await expect(
    page.getByRole('button', { name: 'Coordinates', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('combobox', { name: 'Search for', exact: true }),
  ).toHaveValue('places');
  await expect(
    page.getByRole('button', { name: /^Add Synthetic/ }),
  ).toHaveCount(0);
});
for (const width of [320, 768, 1440])
  test(`combined railway controls remain usable at${width}px with dark theme`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.addInitScript(
      (w) => localStorage.setItem('geolens.workspace.v1', JSON.stringify(w)),
      withTrains(),
    );
    await page.goto('/#layers');
    await openTask(page, 'Settings');
    await page.getByLabel('App theme').selectOption('dark');
    await openTask(page, 'Search');
    await trains(page);
    await expect(page.locator('.railway-marker')).toHaveCount(3);
    await page
      .getByText('Stops and station timetable details', { exact: true })
      .click();
    await page
      .getByRole('button', {
        name: 'Synthetic Alpha Junction (SYN_C) · stop4',
        exact: true,
      })
      .click();
    await expect(
      page.getByRole('region', {
        name: 'Selected railway station details',
        exact: true,
      }),
    ).toContainText('coordinates unavailable');
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    const violations = (
      await new AxeBuilder({ page })
        .include('#workspace-panel')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()
    ).violations;
    expect(violations).toEqual([]);
    mkdirSync('../docs/evidence/redesign/multilayer', { recursive: true });
    await page.screenshot({
      path: artifact(`railway-${width}-dark.png`),
    });
    if (width === 1440) {
      await page
        .getByRole('navigation', { name: 'Main navigation' })
        .getByRole('link', { name: 'Workspace', exact: true })
        .click();
      await openMapActions(page);
      await page
        .getByRole('button', { name: 'Fit all visible layers', exact: true })
        .click();
      expect(
        (
          await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
            .analyze()
        ).violations,
      ).toEqual([]);
      await page.screenshot({
        path: artifact('railway-map-dark.png'),
      });
    }
  });

test.use({ serviceWorkers: 'block' });
