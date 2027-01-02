import { test, expect, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { mkdirSync, writeFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { initialWorkspace } from '../../src/domain/workspace';
import { createLokoProvider } from '../../src/features/railway/lokoProvider';
import { addTrainLayer } from '../../src/features/railway/layers';
import {
  mockRailways,
  railwayWires,
  addTrain,
  newTrainSearch,
} from '../fixtures/railway-wire';
import { openTask, openMapActions } from '../task-navigation';

test.use({ serviceWorkers: 'block' });
test.beforeEach(async ({ context, page }) => {
  await page.clock.install();
  await mockRailways(context);
});
function artifact(name: string) {
  const folder = `../docs/evidence/v211/regression/railway/${test.info().project.name || 'chromium'}`;
  mkdirSync(folder, { recursive: true });
  return `${folder}/${name}`;
}
function workspace() {
  const w = initialWorkspace();
  w.settings.theme = 'grid';
  w.groupSchemaVersion = 2;
  w.places = [
    ['a', 72, 23],
    ['b', 73, 23],
    ['c', 72.5, 24],
  ].map(([id, lon, lat], sequence) => ({
    id: String(id),
    name: String(id),
    lat: Number(lat),
    lon: Number(lon),
    sequence,
    kind: 'custom',
    admin: '',
    countryCode: '',
    custom: true,
  }));
  w.groups = [
    {
      id: 'blue',
      name: 'Blue',
      color: '#2255aa',
      visible: true,
      pointIds: ['a', 'b', 'c'],
      mode: 'shape',
    },
  ];
  return w;
}
async function withTrains(count = 2) {
  let w = workspace();
  for (const [index, wire] of railwayWires().slice(0, count).entries()) {
    const service = await createLokoProvider(
      async () => new Response(JSON.stringify(wire)),
    ).loadService(wire.train_number, new AbortController().signal);
    w = addTrainLayer(
      w,
      { service, fromSequence: 1, toSequence: wire.stations.length },
      `train-${index}`,
    );
    w.railwayLayers![index].color = ['#147d70', '#7755bb', '#a56413'][index];
  }
  return w;
}
async function seed(page: Page, w: ReturnType<typeof workspace>) {
  await page.addInitScript((value) => {
    if (!localStorage.getItem('geolens.workspace.v1'))
      localStorage.setItem('geolens.workspace.v1', JSON.stringify(value));
  }, w);
}
async function restore(page: Page, numbers = ['90001', '90002']) {
  await openTask(page, 'Trains');
  for (const number of numbers) {
    await page
      .getByRole('button', { name: `Load saved train ${number}`, exact: true })
      .click();
    await page.clock.runFor(800);
    await newTrainSearch(page);
  }
}
async function manage(page: Page) {
  await openTask(page, 'Layers');
  await page.getByRole('button', { name: 'Trains', exact: true }).click();
}

test('mixed1000point20group3train workload preserves unrelated layers during a train update', async ({
  page,
  browser,
}) => {
  test.setTimeout(90000);
  const w = await withTrains(3);
  w.places = Array.from({ length: 1000 }, (_, i) => ({
    id: `p${i}`,
    name: `Mixed fixture point ${i}`,
    lat:
      20 +
      Math.floor(i / 50) * 0.2 +
      0.05 * Math.sin(((i % 50) * Math.PI) / 25),
    lon:
      70 +
      Math.floor(i / 50) * 0.2 +
      0.05 * Math.cos(((i % 50) * Math.PI) / 25),
    kind: 'custom',
    admin: 'Owned performance fixture',
    countryCode: '',
    custom: true,
    sequence: i,
  }));
  w.groups = Array.from({ length: 20 }, (_, i) => ({
    id: `g${i}`,
    name: `Group ${i}`,
    color: i % 2 ? '#dd6655' : '#2255aa',
    visible: true,
    pointIds: w.places.slice(i * 50, i * 50 + 50).map((p) => p.id),
    mode: i % 2 ? ('path' as const) : ('hull' as const),
  }));
  await seed(page, w);
  const start = performance.now();
  await page.goto('/');
  await expect(page.locator('.geolens-marker')).toHaveCount(1000);
  await expect(page.locator('.railway-marker')).toHaveCount(0);
  await restore(page, ['90001', '90002', '90003']);
  await expect(page.locator('.railway-marker')).toHaveCount(3);
  const restoreMs = performance.now() - start;
  const geo = await page
      .locator('path[stroke="#2255aa"]')
      .first()
      .elementHandle(),
    otherTrain = await page
      .locator('.leaflet-railway-connections-pane path[stroke="#7755bb"]')
      .first()
      .elementHandle(),
    marker = await page.locator('.geolens-marker').first().elementHandle();
  await manage(page);
  await page
    .getByRole('button', { name: /^Select railway layer Contract Loop/ })
    .click();
  const edit = performance.now();
  await page
    .getByLabel('Selected train color', { exact: true })
    .fill('#b84b33');
  await expect(
    page.locator('.leaflet-railway-connections-pane path[stroke="#b84b33"]'),
  ).toHaveCount(2);
  const colorMs = performance.now() - edit;
  expect(await geo!.evaluate((el) => el.isConnected)).toBe(true);
  expect(await otherTrain!.evaluate((el) => el.isConnected)).toBe(true);
  expect(await marker!.evaluate((el) => el.isConnected)).toBe(true);
  writeFileSync(
    artifact('mixed-performance.json'),
    JSON.stringify(
      {
        browser: browser.version(),
        platform: process.platform,
        locations: 1000,
        groups: 20,
        trains: 3,
        sharedTrainStationMarkers: 3,
        restoreMs,
        colorMs,
        note: 'Local invented wire fixtures, including deliberate exact-reference restoration; not live-provider or physical-device evidence.',
      },
      null,
      2,
    ),
  );
  expect(restoreMs).toBeLessThan(10000);
  expect(colorMs).toBeLessThan(5000);
  await expect(page.locator('.map-canvas')).toHaveCount(1);
});

test('number/name search adds independent trains alongside groups, with shared stations and reference-only restoration', async ({
  page,
}) => {
  let syntheticRequests = 0;
  page.on('request', (r) => {
    if (r.url().includes('railway-synthetic')) syntheticRequests++;
  });
  await seed(page, workspace());
  await page.goto('/#trains');
  await expect(page.getByRole('checkbox', { name: /fictional/i })).toHaveCount(
    0,
  );
  await addTrain(page, '90001');
  await expect(page.locator('.railway-marker')).toHaveCount(2);
  await newTrainSearch(page);
  await addTrain(page, '90002');
  await expect(page.locator('.railway-marker')).toHaveCount(3);
  await expect(page.locator('.geolens-marker')).toHaveCount(3);
  await manage(page);
  await page
    .getByRole('button', { name: /^Select railway layer Contract Loop/ })
    .click();
  await page
    .getByLabel('Selected train color', { exact: true })
    .fill('#147d70');
  await page
    .getByRole('button', { name: '← All train layers', exact: true })
    .click();
  await page
    .getByRole('button', { name: /^Select railway layer Contract Coast/ })
    .click();
  await page
    .getByLabel('Selected train color', { exact: true })
    .fill('#7755bb');
  await expect(
    page.locator('.leaflet-railway-connections-pane path[stroke="#147d70"]'),
  ).toHaveCount(2);
  await expect(
    page.locator('.leaflet-railway-connections-pane path[stroke="#7755bb"]'),
  ).toHaveCount(2);
  await expect(page.locator('path[stroke="#2255aa"]')).toHaveCount(3);
  expect(
    await page
      .locator('.leaflet-railway-connections-pane path[stroke="#147d70"]')
      .first()
      .getAttribute('stroke-dasharray'),
  ).not.toBe(
    await page
      .locator('.leaflet-railway-connections-pane path[stroke="#7755bb"]')
      .first()
      .getAttribute('stroke-dasharray'),
  );
  await expect(
    page.locator(
      '.railway-marker[aria-label*="SYNA"][aria-label*="Loop"][aria-label*="Coast"]',
    ),
  ).toHaveCount(1);
  const retained = await page
    .locator('.leaflet-railway-connections-pane path[stroke="#147d70"]')
    .first()
    .elementHandle();
  await page
    .getByLabel('Selected train color', { exact: true })
    .fill('#b84b33');
  await expect(
    page.locator('.leaflet-railway-connections-pane path[stroke="#b84b33"]'),
  ).toHaveCount(2);
  expect(await retained!.evaluate((el) => el.isConnected)).toBe(true);
  const accuracy = page.getByRole('combobox', {
    name: 'Selected train route accuracy',
    exact: true,
  });
  await accuracy.selectOption('1');
  await expect(
    page.locator('.leaflet-railway-connections-pane path[stroke="#b84b33"]'),
  ).toHaveCount(0);
  await expect(page.locator('.railway-marker')).toHaveCount(3);
  await accuracy.selectOption('2');
  await expect(
    page.locator('.leaflet-railway-connections-pane path[stroke="#b84b33"]'),
  ).toHaveCount(2);
  await page
    .getByRole('button', { name: '← All train layers', exact: true })
    .click();
  await page
    .getByRole('checkbox', { name: /^Compare train Contract Loop/ })
    .check();
  await page
    .getByRole('checkbox', { name: /^Compare train Contract Coast/ })
    .check();
  await expect(page.getByText(/Common scheduled station IDs:/)).toContainText(
    'IR:SYNA, IR:SYNB',
  );
  const loop = page.getByRole('checkbox', { name: /^Contract Loop/ });
  await loop.uncheck();
  await expect(
    page.locator('.leaflet-railway-connections-pane path[stroke="#147d70"]'),
  ).toHaveCount(0);
  await expect(page.locator('.railway-marker')).toHaveCount(3);
  await loop.check();
  await expect(
    page.locator('.leaflet-railway-connections-pane path[stroke="#147d70"]'),
  ).toHaveCount(2);
  const station = page.locator('.railway-marker[aria-label*="SYNA"]');
  await station.focus();
  await page.keyboard.press('Enter');
  await expect(
    page.getByRole('region', {
      name: 'Selected railway station details',
      exact: true,
    }),
  ).toContainText('IR:SYNA');
  await openTask(page, 'Saved');
  await page.getByRole('button', { name: 'Save map', exact: true }).click();
  await page
    .getByRole('group', { name: 'Library section', exact: true })
    .getByRole('button', { name: 'Files', exact: true })
    .click();
  const waiting = page.waitForEvent('download');
  await page
    .getByRole('button', { name: 'Export map file (JSON)', exact: true })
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
  await expect(page.locator('.railway-marker')).toHaveCount(0);
  await restore(page);
  await expect(page.locator('.railway-marker')).toHaveCount(3);
  await expect(
    page.locator('.leaflet-railway-connections-pane path[stroke="#b84b33"]'),
  ).toHaveCount(2);
  await openTask(page, 'Layers');
  await page.getByRole('button', { name: 'Boundaries', exact: true }).click();
  await page.getByText(/Indian states & union territories/).click();
  await page.getByLabel('Gujarat', { exact: true }).check();
  await expect(
    page.locator('.leaflet-region-outlines-pane canvas'),
  ).toBeVisible();
  await openMapActions(page);
  await page
    .getByRole('button', { name: 'Fit all visible layers', exact: true })
    .click();
  await expect(page.locator('.railway-marker')).toHaveCount(3);
  await expect(page.locator('.map-canvas')).toHaveCount(1);
  expect(syntheticRequests).toBe(0);
  await page.screenshot({
    path: artifact('groups-trains-boundary-desktop.png'),
  });
});

test('unavailable catalog references preserve geographical data without substituting a timetable', async ({
  page,
}) => {
  const w = await withTrains(1);
  w.railwayLayers![0].catalogVersion = 'unavailable-old-catalog';
  await seed(page, w);
  await page.goto('/#trains');
  await restore(page, ['90001']);
  await expect(page.locator('.railway-marker')).toHaveCount(0);
  await manage(page);
  await page
    .getByRole('button', {
      name: /^Select railway layer Contract Loop .* 90001/,
    })
    .click();
  await expect(
    page.getByText(/Timetable not loaded\. Load this train/),
  ).toBeVisible();
  await expect(page.locator('.geolens-marker')).toHaveCount(3);
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem('geolens.workspace.v1')!)
          .railwayLayers[0].catalogVersion,
    ),
  ).toBe('unavailable-old-catalog');
});

test('untrusted station labels render as text in controls and map tooltips', async ({
  page,
  context,
}) => {
  const wires = railwayWires();
  const label = 'Contract <img src=x onerror=globalThis.__railXss=true> Alpha';
  for (const wire of wires)
    for (const s of wire.stations) if (s.code === 'SYNA') s.name = label;
  await mockRailways(context, wires);
  await page.goto('/#trains');
  await addTrain(page, '90001');
  await expect(page.locator('.railway-marker')).toHaveCount(2);
  await expect(page.locator('.railway-marker img')).toHaveCount(0);
  await expect(page.getByText(label, { exact: true }).first()).toBeAttached();
  expect(
    await page.evaluate(
      () => !!(globalThis as unknown as Record<string, unknown>).__railXss,
    ),
  ).toBe(false);
});

test('canonical station search respects loop occurrences, reverse order, empty matches and overnight details', async ({
  page,
}) => {
  await page.goto('/#trains');
  await page
    .getByRole('button', { name: 'Between stations', exact: true })
    .click();
  async function find(from: string, to: string) {
    await page.getByRole('combobox', { name: 'From', exact: true }).fill(from);
    await page.getByRole('combobox', { name: 'To', exact: true }).fill(to);
    await page.getByLabel('Journey date', { exact: true }).fill('2026-12-28');
    await page
      .getByRole('button', { name: 'Find trains', exact: true })
      .click();
    await page.clock.runFor(3000);
  }
  await find('SYNA', 'SYNA');
  await expect(
    page.getByRole('button', { name: /^Preview journey/ }),
  ).toHaveCount(1);
  await page.getByRole('button', { name: /^Preview journey/ }).click();
  await page.clock.runFor(800);
  await page
    .getByRole('button', { name: 'Add journey 90001 stops 1–3', exact: true })
    .click();
  await page.locator('.station-timeline details > summary').nth(1).click();
  await expect(page.getByText(/Arrival 00:10 · day 2/)).toBeVisible();
  await newTrainSearch(page);
  await find('SYNC', 'SYNB');
  await expect(
    page.getByText('No trains found. Change your search and try again.', {
      exact: true,
    }),
  ).toBeVisible();
  await find('SYNB', 'SYNA');
  await expect(
    page.getByRole('button', { name: /^Preview journey/ }),
  ).toHaveCount(2);
  await page
    .getByRole('button', { name: 'Number or name', exact: true })
    .click();
  await page
    .getByRole('textbox', { name: 'Train name or number', exact: true })
    .fill('RETURN');
  await page.getByRole('button', { name: 'Find trains', exact: true }).click();
  await page.clock.runFor(800);
  await expect(
    page.getByRole('button', { name: /^Preview journey Contract Return/ }),
  ).toHaveCount(1);
  await page
    .getByRole('textbox', { name: 'Train name or number', exact: true })
    .fill('not a service');
  await expect(
    page.getByRole('button', { name: /^Preview journey/ }),
  ).toHaveCount(0);
});

test('provider failures allow deliberate retry and place search remains available without fictional fallback', async ({
  page,
  context,
}) => {
  let count = 0;
  await context.route('**/api/v1/search/train?*', (route) => {
    count++;
    return count === 1
      ? route.fulfill({ status: 503, body: 'Unavailable' })
      : route.fulfill({ json: [{ '90001': 'Contract Loop Demonstration' }] });
  });
  await page.goto('/#trains');
  await page
    .getByRole('textbox', { name: 'Train name or number', exact: true })
    .fill('Loop');
  await page.getByRole('button', { name: 'Find trains', exact: true }).click();
  await page.clock.runFor(800);
  await expect(page.getByText(/HTTP503/)).toBeVisible();
  expect(count).toBe(1);
  await page.getByRole('button', { name: 'Find trains', exact: true }).click();
  await page.clock.runFor(800);
  await expect(
    page.getByRole('button', { name: /^Preview journey Contract Loop/ }),
  ).toBeVisible();
  expect(count).toBe(2);
  await openTask(page, 'Search');
  await expect(
    page.getByRole('button', { name: 'Coordinates', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: /^Preview journey/ }),
  ).toBeHidden();
});

test('a delayed provider response cannot reopen a replaced search context', async ({
  page,
  context,
}) => {
  let release = () => {},
    finished = false;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await context.route('**/api/v1/search/train?*', async (route) => {
    await gate;
    await route
      .fulfill({ json: [{ '90001': 'Contract Loop Demonstration' }] })
      .catch(() => {});
    finished = true;
  });
  await page.goto('/#trains');
  await page
    .getByRole('textbox', { name: 'Train name or number', exact: true })
    .fill('Loop');
  await page.getByRole('button', { name: 'Find trains', exact: true }).click();
  await openTask(page, 'Search');
  release();
  await expect.poll(() => finished).toBe(true);
  await expect(
    page.getByRole('button', { name: 'Coordinates', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: /^Preview journey/ }),
  ).toHaveCount(0);
  await openTask(page, 'Trains');
  await expect(
    page.getByRole('textbox', { name: 'Train name or number', exact: true }),
  ).toHaveValue('Loop');
  await expect(
    page.getByRole('button', { name: /^Preview journey/ }),
  ).toHaveCount(0);
});

for (const width of [320, 768, 1440])
  test(`combined railway controls remain usable at${width}px with dark theme`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await seed(page, await withTrains());
    await page.goto('/#trains');
    await restore(page);
    await expect(page.locator('.railway-marker')).toHaveCount(3);
    await openTask(page, 'Settings');
    await page.getByLabel('App theme', { exact: true }).selectOption('dark');
    await manage(page);
    await page
      .getByRole('button', { name: /^Select railway layer Contract Loop/ })
      .click();
    await page
      .getByRole('button', { name: 'Contract Alpha Junction', exact: true })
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
    expect(
      (
        await new AxeBuilder({ page })
          .include('#workspace-panel')
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze()
      ).violations,
    ).toEqual([]);
    await page.screenshot({ path: artifact(`railway-${width}-dark.png`) });
    if (width === 1440) {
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
    }
  });

test('saved trains stay readable offline, style Back returns to the journey, and removal is direct', async ({
  page,
  context,
}) => {
  await seed(page, await withTrains());
  await page.goto('/#trains');
  const saved = page.getByRole('region', { name: 'Indian railway search' });
  await expect(saved.getByText('Contract Loop Demonstration')).toBeVisible();
  await expect(page.getByText(/loko:/)).toHaveCount(0);
  await restore(page);
  await expect(page.locator('.railway-marker')).toHaveCount(3);

  await page
    .getByRole('button', { name: 'Load saved train 90001', exact: true })
    .click();
  await page.clock.runFor(800);
  await page.getByRole('button', { name: 'Style route', exact: true }).click();
  await page
    .getByRole('button', { name: '← Back to journey', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Style route', exact: true }),
  ).toBeVisible();

  await manage(page);
  const row = page.getByRole('button', {
    name: /^Select railway layer Contract Coast/,
  });
  if (!(await row.isVisible()))
    await page
      .getByRole('button', { name: '← All train layers', exact: true })
      .click();
  await row.click();
  await expect(
    page.getByRole('button', { name: '← Back to journey', exact: true }),
  ).toHaveCount(0);
  await page
    .getByRole('button', { name: '← All train layers', exact: true })
    .click();
  await page.clock.runFor(100);
  await expect(row).toBeFocused();

  await page
    .getByRole('button', { name: /^Remove train Contract Loop/ })
    .click();
  await expect(
    page.locator('.leaflet-railway-connections-pane path[stroke="#147d70"]'),
  ).toHaveCount(0);
  await expect(
    page.locator('.leaflet-railway-connections-pane path[stroke="#7755bb"]'),
  ).toHaveCount(2);
  await expect(page.locator('.geolens-marker')).toHaveCount(3);

  await context.route('**/api/v1/**', (route) =>
    route.fulfill({ contentType: 'text/plain', body: 'Have a nice day!' }),
  );
  await page.reload();
  await openTask(page, 'Trains');
  await expect(saved.getByText('Contract Coast Demonstration')).toBeVisible();
  await page
    .getByRole('button', { name: 'Load saved train 90002', exact: true })
    .click();
  await page.clock.runFor(800);
  await expect(
    page.getByText(/Loko did not accept this request/),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Remove saved train 90002', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: /^Load saved train/ }),
  ).toHaveCount(0);
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem('geolens.workspace.v1')!).railwayLayers
          .length,
    ),
  ).toBe(0);
});

test('deleting hidden, overlapping and train-sharing layers leaves no owned geometry, markers or labels behind', async ({
  page,
}) => {
  page.setDefaultTimeout(5000);
  const w = await withTrains(1);
  const colors = {
    markers: '#111199',
    path: '#991111',
    all: '#119911',
    hull: '#991199',
  };
  w.settings.markerColor = '#223344';
  w.groups = Object.entries(colors).map(([mode, color]) => ({
    id: mode,
    name: `Group ${mode}`,
    color,
    visible: true,
    pointIds: ['a', 'b', 'c'],
    mode: mode as 'markers' | 'path' | 'all' | 'hull',
  }));
  await seed(page, w);
  await page.goto('/');
  await restore(page, ['90001']);
  const train = page.locator(
    '.leaflet-railway-connections-pane path[stroke="#147d70"]',
  );
  await expect(train).toHaveCount(2);
  await openTask(page, 'Layers');
  await page.getByRole('button', { name: 'Groups', exact: true }).click();
  const paths = (color: string) =>
    page.locator(`.map-canvas path[stroke="${color}"]`);
  for (const mode of ['path', 'all', 'hull'] as const)
    await expect(paths(colors[mode])).not.toHaveCount(0);

  // Hide one first: a hidden layer must not return when its group is deleted.
  await page.getByText('Map layers', { exact: true }).click();
  await page
    .getByRole('checkbox', { name: 'Group Group path', exact: true })
    .uncheck();
  await page.keyboard.press('Escape');
  await expect(paths(colors.path)).toHaveCount(0);

  for (const mode of Object.keys(colors) as (keyof typeof colors)[]) {
    await page
      .getByRole('button', { name: new RegExp(`^Select group Group ${mode} `) })
      .click();
    await page
      .getByRole('button', {
        name: `Ungroup & remove Group ${mode}`,
        exact: true,
      })
      .click();
    await page
      .getByRole('group', { name: 'Confirm group removal' })
      .getByRole('button', { name: 'Confirm group removal', exact: true })
      .click();
    await expect(paths(colors[mode])).toHaveCount(0);
    await expect(page.locator('.geolens-marker')).toHaveCount(3);
    await expect(train).toHaveCount(2);
  }
  await page.getByText('Map layers', { exact: true }).click();
  await expect(
    page.getByRole('group', { name: 'Map legend' }).getByText(/^Group /),
  ).toHaveCount(0);
  await page.keyboard.press('Escape');

  await openTask(page, 'Maps');
  await page.getByRole('button', { name: 'Clear all', exact: true }).click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /clear/i })
    .click();
  await expect(page.locator('.geolens-marker')).toHaveCount(0);
  await expect(page.locator('.place-label')).toHaveCount(0);
  await expect(page.locator('.leaflet-overlay-pane path')).toHaveCount(0);
  await expect(train).toHaveCount(2);

  await manage(page);
  await page
    .getByRole('button', { name: /^Remove train Contract Loop/ })
    .click();
  await expect(page.locator('.railway-marker')).toHaveCount(0);
  await expect(train).toHaveCount(0);
  await expect(page.locator('.leaflet-tooltip')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('.map-canvas path[stroke]')).toHaveCount(0);
  await expect(page.locator('.geolens-marker, .railway-marker')).toHaveCount(0);
});
