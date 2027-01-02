import { test, expect, type Locator } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { initialWorkspace } from '../../src/domain/workspace';
import { openMapActions, openTask } from '../task-navigation';

// Test-only invented schedules in the real adapter's observed wire contract.
// These are NOT actual trains/timetables and never become production fallback.
const cities: [string, number, number][] = [
  ['Ahmedabad', 23.0225, 72.5714],
  ['Vadodara', 22.3072, 73.1812],
  ['Dahod', 22.837, 74.253],
  ['Surat', 21.1702, 72.8311],
  ['Ajmer', 26.4499, 74.6399],
  ['Beawar', 26.1012, 74.3203],
  ['Jodhpur', 26.2389, 73.0243],
  ['Jaipur', 26.9124, 75.7873],
];
function schedule(number: string) {
  const stations = Array.from({ length: 30 }, (_, i) => {
    const branch = number === '00008' && i % 5 !== 0;
    const minutes = 8 * 60 + i * 10;
    const clock = `${Math.floor(minutes / 60)
      .toString()
      .padStart(2, '0')}:${(minutes % 60).toString().padStart(2, '0')}`;
    return {
      code: `${branch ? 'B' : 'A'}${String(i).padStart(3, '0')}`,
      name: `Contract ${branch ? 'branch' : 'shared'} station ${i + 1}`,
      arr_time: i ? clock : '',
      dep_time: i === 29 ? '' : clock,
      day: 1,
      distance_km: i * 20,
      lat: 22 + i * 0.15,
      lng: 72 + i * 0.1 + (branch ? 0.2 : 0),
      is_stop: true,
    };
  });
  return {
    train_number: number,
    train_name: `Contract fixture ${number}`,
    from_stn: stations[0].code,
    to_stn: stations.at(-1)!.code,
    running_days: '1010101',
    stations,
  };
}

test('audit rejected a0f94d2 journeys and rendered first folds with isolated provider fixtures', async ({
  context,
  page,
}) => {
  test.setTimeout(120000);
  page.setDefaultTimeout(8000);
  await page.clock.install({ time: new Date('2026-12-24T10:00:00Z') });
  await context.route('**/*', (route) => {
    const u = new URL(route.request().url());
    if (u.hostname === '127.0.0.1') return route.continue();
    if (u.hostname === 'photon.komoot.io') {
      const q = u.searchParams.get('q') ?? '';
      const found = cities.find(
        ([name]) => name.toLowerCase() === q.toLowerCase(),
      );
      return route.fulfill({
        json: {
          type: 'FeatureCollection',
          features: found
            ? [
                {
                  type: 'Feature',
                  geometry: {
                    type: 'Point',
                    coordinates: [found[2], found[1]],
                  },
                  properties: {
                    osm_type: 'N',
                    osm_id: 900 + cities.indexOf(found),
                    name: found[0],
                    osm_value: 'city',
                    state: cities.indexOf(found) < 4 ? 'Gujarat' : 'Rajasthan',
                    country: 'India',
                    countrycode: 'in',
                  },
                },
              ]
            : [],
        },
      });
    }
    if (u.hostname !== 'lokox.devh.in') return route.abort('blockedbyclient');
    const headers = {
      'access-control-allow-origin': '*',
      'access-control-allow-methods': 'GET, POST, OPTIONS',
      'access-control-allow-headers': 'content-type',
    };
    if (route.request().method() === 'OPTIONS')
      return route.fulfill({ status: 204, headers });
    return route.fulfill({
      headers,
      json: u.pathname.endsWith('/train/schedule')
        ? schedule(route.request().postDataJSON().train)
        : [
            { '00007': 'Contract fixture seven' },
            { '00008': 'Contract fixture eight' },
          ],
    });
  });
  const w = initialWorkspace();
  w.settings.theme = 'grid';
  await page.addInitScript((w) => {
    if (!localStorage.getItem('geolens.workspace.v1'))
      localStorage.setItem('geolens.workspace.v1', JSON.stringify(w));
  }, w);
  const folder = '../docs/evidence/v29/before';
  mkdirSync(folder, { recursive: true });
  const records: unknown[] = [];
  async function capture(name: string, focus?: Locator) {
    for (const [width, height] of [
      [390, 900],
      [820, 1180],
      [1440, 900],
    ]) {
      await page.setViewportSize({ width, height });
      if (focus) await focus.scrollIntoViewIfNeeded();
      await page.screenshot({ path: `${folder}/${name}-${width}.png` });
      records.push({
        name,
        width,
        height,
        ...(await page.locator('.sidebar-content').evaluate((el) => ({
          scrollTop: el.scrollTop,
          scrollHeight: el.scrollHeight,
          clientHeight: el.clientHeight,
          controls: el.querySelectorAll('button,input,select,summary').length,
        }))),
      });
    }
  }
  await page.goto('/#map');
  await page.evaluate(() => document.fonts.ready);
  await capture('empty');
  async function addCities(first: number, last: number) {
    await openTask(page, 'Search');
    for (const [name] of cities.slice(first, last)) {
      await page.getByLabel('Search for a place', { exact: true }).fill(name);
      await page.clock.fastForward(1300);
      await page
        .locator('.search-panel form')
        .getByRole('button', { name: 'Search', exact: true })
        .click();
      await page.locator('.result-action').click();
    }
    await openTask(page, 'Workspace');
    const assignment = page
      .locator('summary')
      .filter({ hasText: /^Group selected locations/ });
    if (
      !(await assignment.evaluate(
        (el) => (el.parentElement as HTMLDetailsElement).open,
      ))
    )
      await assignment.click();
    const enable = page.getByRole('button', {
      name: 'Select locations for grouping',
      exact: true,
    });
    if (await enable.count()) await enable.click();
    await page
      .getByRole('button', { name: 'Clear group selection', exact: true })
      .click();
    for (const [name] of cities.slice(first, last))
      await page
        .getByRole('checkbox', {
          name: `Select ${name} for grouping`,
          exact: true,
        })
        .check();
    await page
      .getByLabel('Selected group name', { exact: true })
      .fill(first ? 'Rajasthan cities' : 'Gujarat cities');
    await page
      .getByLabel('Selected group color', { exact: true })
      .fill(first ? '#c56b3c' : '#2e6b9e');
    await page
      .getByRole('button', { name: 'Add selected to group', exact: true })
      .click();
  }
  await addCities(0, 4);
  await capture('first-group');
  await addCities(4, 8);
  await capture('workspace-groups', page.locator('.place-list'));
  await openTask(page, 'Search');
  await page.getByLabel('Search for a place', { exact: true }).fill('Dahod');
  await page.clock.fastForward(1300);
  await page
    .locator('.search-panel form')
    .getByRole('button', { name: 'Search', exact: true })
    .click();
  await capture('place-search', page.locator('.search-panel'));
  await page.getByRole('button', { name: 'Paste list', exact: true }).click();
  await page
    .getByLabel('Paste your places')
    .fill('Ahmedabad\nVadodara\nDahod\nSurat');
  await page.getByRole('button', { name: 'Prepare list', exact: true }).click();
  await capture('multiple-place', page.locator('.bulk-entry'));
  await openTask(page, 'Layers');
  await page.getByText('Location groups', { exact: true }).click();
  for (const name of ['Gujarat cities', 'Rajasthan cities']) {
    await page
      .getByRole('button', { name: new RegExp(`^Select group ${name} `) })
      .click();
    await page
      .getByRole('combobox', { name: `Mode for ${name}`, exact: true })
      .selectOption('shape');
  }
  await capture('layers-groups');
  await page
    .getByRole('button', { name: 'Compare groups', exact: true })
    .click();
  for (const name of ['Gujarat cities', 'Rajasthan cities'])
    await page
      .getByRole('checkbox', { name: `Compare group ${name}`, exact: true })
      .check();
  await page
    .getByRole('button', { name: 'Compare selected groups', exact: true })
    .click();
  await capture('group-comparison', page.locator('[data-group-comparison]'));
  await openTask(page, 'Search');
  await page
    .getByRole('combobox', { name: 'Search for', exact: true })
    .selectOption('trains');
  await capture('railway-entry');
  await page
    .getByLabel('Real train number or name', { exact: true })
    .fill('Contract');
  await page.clock.fastForward(1300);
  await page
    .getByRole('button', { name: 'Search real trains', exact: true })
    .click();
  await capture('train-results', page.locator('.rail-search-results'));
  await page.clock.fastForward(1300);
  await page
    .getByRole('button', {
      name: 'Load schedule Contract fixture seven 00007',
      exact: true,
    })
    .click();
  await capture('schedule-preview');
  await page.getByRole('button', { name: /^Add real journey 00007/ }).click();
  await capture('added-train');
  await page.clock.fastForward(1300);
  await page
    .getByRole('button', {
      name: 'Load schedule Contract fixture eight 00008',
      exact: true,
    })
    .click();
  await page.getByRole('button', { name: /^Add real journey 00008/ }).click();
  for (const checkbox of await page
    .getByRole('checkbox', { name: /^Compare train Contract/ })
    .all())
    await checkbox.check();
  await capture('train-comparison');
  await openTask(page, 'Workspace');
  await openMapActions(page);
  await page.getByRole('button', { name: 'India view', exact: true }).click();
  await capture('country-railway');
  await page.locator('.leaflet-control-zoom-in').click();
  await page.locator('.leaflet-control-zoom-in').click();
  await capture('regional-railway');
  await openTask(page, 'Saved');
  await capture('saved');
  await page
    .getByLabel('Import file format', { exact: true })
    .selectOption('csv');
  await page
    .getByLabel('Import workspace or locations', { exact: true })
    .setInputFiles({
      name: 'invalid-fixture.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from('wrong,columns\nnot,a-map\n'),
    });
  await capture(
    'import-error',
    page.locator('.workspace-library [role="status"]'),
  );
  await openTask(page, 'Search');
  await page.getByRole('button', { name: 'Coordinates', exact: true }).click();
  await capture('coordinates');
  await openTask(page, 'Layers');
  await page.getByText(/Indian states & union territories/).click();
  await page.getByLabel('Gujarat', { exact: true }).check();
  await page.getByLabel('Rajasthan', { exact: true }).check();
  await page
    .getByRole('button', { name: 'Fit selected regions', exact: true })
    .click();
  await capture('boundaries');
  await openTask(page, 'Settings');
  await capture('settings');
  await page.getByLabel('App theme').selectOption('dark');
  await capture('settings-dark');
  await openTask(page, 'Workspace');
  await capture('workspace-dark');
  await page.setViewportSize({ width: 390, height: 900 });
  await page
    .getByRole('button', { name: 'Minimize details sheet', exact: true })
    .click();
  await page.screenshot({ path: `${folder}/mobile-collapsed.png` });
  await page
    .getByRole('button', { name: 'Expand details sheet', exact: true })
    .click();
  await page.screenshot({ path: `${folder}/mobile-expanded.png` });
  await expect(page.locator('.map-canvas')).toHaveCount(1);
  writeFileSync(
    '../docs/evidence/v29/baseline-observations.json',
    JSON.stringify(
      {
        revision: 'a0f94d256dc4b0b15598e4ce2fb4e08a01316527',
        label:
          'Generated actual application captures with deterministic invented provider-wire schedules, not real timetables or owner screenshots. No external provider was contacted.',
        records,
      },
      null,
      2,
    ),
  );
});
