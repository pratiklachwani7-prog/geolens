import { openTask } from '../task-navigation';
import { test, expect } from '@playwright/test';
import { initialWorkspace } from '../../src/domain/workspace';
import { lokoSchedule } from '../fixtures/loko';
import { addTrain, newTrainSearch } from '../fixtures/railway-wire';
test.use({ serviceWorkers: 'block' });
import {
  SYNTHETIC_CATALOG_VERSION,
  SYNTHETIC_PROVIDER_ID,
} from '../../src/features/railway/catalog';
test.beforeEach(async ({ context, page }) => {
  await page.clock.install();
  await context.route('**/*', (r) => {
    const url = new URL(r.request().url());
    if (url.hostname === '127.0.0.1') return r.continue();
    if (url.hostname !== 'lokox.devh.in') return r.abort('blockedbyclient');
    const headers = {
      'access-control-allow-origin': '*',
      'access-control-allow-methods': 'GET, POST, OPTIONS',
      'access-control-allow-headers': 'content-type',
    };
    if (r.request().method() === 'OPTIONS')
      return r.fulfill({ status: 204, headers });
    return r.fulfill({
      json: url.pathname.endsWith('/search/train')
        ? [{ '00007': 'Contract fixture seven' }]
        : lokoSchedule(),
      headers,
    });
  });
});
for (const prefix of ['/', '/GeoLens/'])
  test(`static ${prefix} preserves legacy references and deliberately restores exact real-adapter references`, async ({
    page,
  }) => {
    test.info().annotations.push({
      type: 'browser-version',
      description: page.context().browser()!.version(),
    });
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
    w.groupSchemaVersion = 2;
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
    w.railwaySchemaVersion = 1;
    w.railwayLayers = [
      {
        id: 'loop',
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
        id: 'coast',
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
    await page.addInitScript((w) => {
      if (!localStorage.getItem('geolens.workspace.v1'))
        localStorage.setItem('geolens.workspace.v1', JSON.stringify(w));
    }, w);
    await page.goto(prefix + '#map');
    await expect(page.locator('.railway-marker')).toHaveCount(0);
    await expect(
      page.locator('.geolens-marker:not(.railway-marker)'),
    ).toHaveCount(3);
    await expect(page.locator('path[stroke="#147d70"]')).toHaveCount(0);
    await expect(page.locator('path[stroke="#2255aa"]')).toHaveCount(3);
    await openTask(page, 'Trains');
    await addTrain(page, '00007');
    await expect(page.locator('.railway-marker')).toHaveCount(3);
    await page
      .getByRole('button', { name: 'Style route', exact: true })
      .click();
    await page
      .getByLabel('Selected train color', { exact: true })
      .fill('#b84b33');
    await page.reload();
    await expect(page.locator('.railway-marker')).toHaveCount(0);
    await openTask(page, 'Trains');
    await page
      .getByRole('button', { name: 'Load saved train 00007', exact: true })
      .click();
    await page.clock.runFor(800);
    await newTrainSearch(page);
    await expect(
      page.locator('.leaflet-railway-connections-pane path[stroke="#b84b33"]'),
    ).toHaveCount(3);
    await expect(page.locator('.geolens-marker')).toHaveCount(3);
    expect(
      await page.evaluate(() =>
        JSON.parse(
          localStorage.getItem('geolens.workspace.v1')!,
        ).railwayLayers.slice(0, 2),
      ),
    ).toEqual(w.railwayLayers);
    await expect(page.locator('.map-canvas')).toHaveCount(1);
    const status = await page.request.get(
      prefix + 'data/railway-synthetic.json',
    );
    expect(status.status()).toBe(404);
    expect(await status.text()).not.toContain('synthetic:loop');
  });
