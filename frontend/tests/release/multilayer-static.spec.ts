import { test, expect } from '@playwright/test';
import { initialWorkspace } from '../../src/domain/workspace';
import {
  SYNTHETIC_CATALOG_VERSION,
  SYNTHETIC_PROVIDER_ID,
} from '../../src/features/railway/catalog';
test.beforeEach(async ({ context }) => {
  await context.route('**/*', (r) =>
    new URL(r.request().url()).hostname === '127.0.0.1'
      ? r.continue()
      : r.abort('blockedbyclient'),
  );
});
for (const prefix of ['/', '/GeoLens/'])
  test(`static ${prefix} restores groups and synthetic railway references using local assets`, async ({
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
    await expect(page.locator('.railway-marker')).toHaveCount(3);
    await expect(
      page.locator('.geolens-marker:not(.railway-marker)'),
    ).toHaveCount(3);
    await expect(page.locator('path[stroke="#147d70"]')).toHaveCount(2);
    await expect(page.locator('path[stroke="#2255aa"]')).toHaveCount(3);
    await page
      .getByRole('navigation', { name: 'Main navigation' })
      .getByRole('link', { name: 'New pin', exact: true })
      .click();
    await page
      .getByRole('combobox', { name: 'Search for', exact: true })
      .selectOption('trains');
    await page
      .getByLabel('Selected train color', { exact: true })
      .fill('#b84b33');
    await page.reload();
    await expect(page.locator('path[stroke="#b84b33"]')).toHaveCount(2);
    await expect(page.locator('.map-canvas')).toHaveCount(1);
    const status = await page.request.get(
      prefix + 'data/railway-synthetic.json',
    );
    expect(status.status()).toBe(200);
    expect(status.headers()['cache-control']).toBe('no-cache');
  });
