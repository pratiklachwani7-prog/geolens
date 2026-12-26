import { openTask } from '../task-navigation';
import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';

async function destination(
  page: Page,
  name: 'Saved' | 'Files' | 'Maps' | 'New pin' | 'Layers',
) {
  await openTask(page, name === 'Files' ? 'Saved' : name);
  if (name === 'Saved' || name === 'Files')
    await page
      .getByRole('group', { name: 'Library section', exact: true })
      .getByRole('button', {
        name: name === 'Files' ? 'Files' : 'Maps',
        exact: true,
      })
      .click();
  if (name === 'Layers')
    await page.getByRole('button', { name: 'Groups', exact: true }).click();
}

async function addPoint(page: Page, name: string, lat: string, lon: string) {
  await destination(page, 'New pin');
  await page.getByRole('button', { name: 'Coordinates', exact: true }).click();
  await page.getByLabel('Point name').fill(name);
  await page.getByLabel('Latitude', { exact: true }).fill(lat);
  await page.getByLabel('Longitude', { exact: true }).fill(lon);
  await page.getByRole('button', { name: 'Add point', exact: true }).click();
  await destination(page, 'Maps');
  await expect(
    page.getByTestId('location-card').filter({ hasText: name }),
  ).toHaveCount(1);
}

async function downloadedText(page: Page, button: string, filename: string) {
  await destination(page, 'Files');
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: button, exact: true }).click();
  const download = await pending;
  expect(download.suggestedFilename()).toBe(filename);
  const path = await download.path();
  expect(path).not.toBeNull();
  return readFile(path!, 'utf8');
}

test.beforeEach(async ({ page }) => {
  // Every remote request is fulfilled or blocked, including unexpected providers.
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === 'tile.openstreetmap.org') {
      await route.fulfill({
        contentType: 'image/svg+xml',
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><path fill="#e7eee7" d="M0 0h256v256H0z"/></svg>',
      });
    } else if (url.hostname === 'photon.komoot.io') {
      await route.fulfill({
        json: { type: 'FeatureCollection', features: [] },
      });
    } else if (['127.0.0.1', 'localhost'].includes(url.hostname)) {
      await route.continue();
    } else {
      await route.abort('blockedbyclient');
    }
  });
});

test('named workspaces survive switching, deletion recovery and reload', async ({
  page,
}) => {
  await page.goto('/#new');
  await addPoint(page, 'River start', '23.02', '72.57');
  await destination(page, 'Saved');
  await page.getByLabel('Workspace name', { exact: true }).fill('River study');
  await page
    .getByRole('button', { name: 'Rename workspace', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Save current workspace', exact: true })
    .click();
  await page
    .getByLabel('Workspace name', { exact: true })
    .fill('Coastal study');
  await page
    .getByRole('button', { name: 'Create workspace', exact: true })
    .click();
  await expect(page).toHaveURL(/#map$/);
  await expect(page.getByTestId('location-card')).toHaveCount(0);
  await addPoint(page, 'Coastal stop', '21.17', '72.83');
  await destination(page, 'Saved');
  // Remount must show the active name, rather than the first collection entry.
  await expect(page.getByLabel('Workspace name', { exact: true })).toHaveValue(
    'Coastal study',
  );
  await page
    .getByRole('button', { name: 'Duplicate workspace', exact: true })
    .click();
  await destination(page, 'Saved');
  await expect(page.locator('.saved-map-card')).toHaveCount(3);
  await page
    .getByRole('button', { name: 'Delete selected workspace', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Keep saved workspace', exact: true })
    .click();
  await expect(page.locator('.saved-map-card')).toHaveCount(3);
  await page
    .getByRole('button', { name: 'Delete selected workspace', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Confirm workspace deletion', exact: true })
    .click();
  await destination(page, 'Saved');
  await expect(page.locator('.saved-map-card')).toHaveCount(2);
  await page
    .getByRole('button', { name: 'Recover deleted workspace', exact: true })
    .click();
  await expect(page.getByTestId('location-card')).toHaveCount(1);
  await expect(page.getByTestId('location-card')).toContainText('Coastal stop');
  await destination(page, 'Saved');
  await page
    .locator('.saved-map-card')
    .filter({ hasText: 'River study' })
    .click();
  await page
    .getByRole('button', { name: 'Open workspace', exact: true })
    .click();
  await expect(page.getByTestId('location-card')).toContainText('River start');
  await page.reload();
  await expect(page.getByTestId('location-card')).toHaveCount(1);
  await expect(page.getByTestId('location-card')).toContainText('River start');
});

test('groups hide map members while retaining places and export their saved membership', async ({
  page,
}) => {
  await page.goto('/#new');
  await addPoint(page, 'Grouped stop', '23', '72');
  await addPoint(page, 'Independent stop', '25', '75');
  await page
    .getByTestId('location-card')
    .filter({ hasText: 'Grouped stop' })
    .locator('.place-select')
    .click();
  await destination(page, 'Layers');
  await page
    .getByRole('button', { name: 'Create a group', exact: true })
    .click();
  await page.getByLabel('New group name', { exact: true }).fill('Research');
  await page.getByLabel('New group color', { exact: true }).fill('#225588');
  await page.getByRole('button', { name: 'Create group', exact: true }).click();
  await page
    .getByRole('checkbox', {
      name: 'Grouped stop belongs to Research',
      exact: true,
    })
    .check();
  await page
    .getByLabel('Rename Research', { exact: true })
    .fill('Field visits');
  await page.getByRole('button', { name: 'Rename group', exact: true }).click();
  await page
    .getByRole('checkbox', { name: /Field visits.*1 places/ })
    .uncheck();
  await expect(page.locator('.geolens-marker')).toHaveCount(1);
  await destination(page, 'Maps');
  await expect(page.getByTestId('location-card')).toHaveCount(2);
  await destination(page, 'Files');
  const exported = JSON.parse(
    await downloadedText(
      page,
      'Export workspace JSON',
      'geolens-workspace.json',
    ),
  );
  expect(exported.workspace.groups).toEqual([
    expect.objectContaining({
      name: 'Field visits',
      color: '#225588',
      visible: false,
    }),
  ]);
  const placeId = exported.workspace.places.find(
    (place: { id: string; name: string }) => place.name === 'Grouped stop',
  ).id;
  expect(exported.workspace.groups[0].pointIds).toEqual([placeId]);
  const csv = await downloadedText(
    page,
    'Export locations CSV',
    'geolens-locations.csv',
  );
  expect(csv).toContain('Grouped stop');
  expect(csv).toContain('Independent stop');
  const geojson = JSON.parse(
    await downloadedText(
      page,
      'Export locations GeoJSON',
      'geolens-locations.geojson',
    ),
  );
  expect(geojson.features).toHaveLength(2);
  expect(
    geojson.features.map(
      (feature: { geometry: { coordinates: number[] } }) =>
        feature.geometry.coordinates,
    ),
  ).toContainEqual([72, 23]);
  await page.reload();
  await destination(page, 'Files');
  await destination(page, 'Layers');
  await expect(
    page.getByRole('checkbox', { name: /Field visits.*1 places/ }),
  ).not.toBeChecked();
  await page
    .getByRole('button', { name: 'Select group Field visits', exact: true })
    .click();
  await expect(
    page.getByLabel('Rename Field visits', { exact: true }),
  ).toBeVisible();
  await page.getByRole('checkbox', { name: /Field visits.*1 places/ }).check();
  await expect(page.locator('.geolens-marker')).toHaveCount(2);
  await page
    .getByRole('button', { name: 'Ungroup & remove Field visits', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Confirm group removal', exact: true })
    .click();
  await destination(page, 'Maps');
  await expect(page.getByTestId('location-card')).toHaveCount(2);
});

test('file uploads merge and deduplicate, reject malformed input, and restore a replaced workspace', async ({
  page,
}) => {
  await page.goto('/#new');
  await addPoint(page, 'Original stop', '23', '72');
  await destination(page, 'Files');
  const original = await downloadedText(
    page,
    'Export workspace JSON',
    'geolens-workspace.json',
  );
  await page
    .getByLabel('Import file format', { exact: true })
    .selectOption('csv');
  await page
    .getByLabel('Import workspace or locations', { exact: true })
    .setInputFiles({
      name: 'locations.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(
        'name,latitude,longitude\nDuplicate,23,72\n"Harbour, east",22,73\n',
      ),
    });
  await expect(
    page.getByRole('status').filter({ hasText: 'Import complete.' }),
  ).toContainText('1 duplicate');
  await destination(page, 'Maps');
  await expect(page.getByTestId('location-card')).toHaveCount(2);
  await expect(
    page.getByTestId('location-card').filter({ hasText: 'Harbour, east' }),
  ).toHaveCount(1);
  await destination(page, 'Files');
  await page
    .getByLabel('Import file format', { exact: true })
    .selectOption('geojson');
  await page
    .getByLabel('Import workspace or locations', { exact: true })
    .setInputFiles({
      name: 'bad.geojson',
      mimeType: 'application/json',
      buffer: Buffer.from(
        '{"type":"FeatureCollection","features":[{"type":"Feature","geometry":{"type":"LineString","coordinates":[[1,2],[3,4]]}}]}',
      ),
    });
  await expect(
    page.getByRole('status').filter({ hasText: /Point/ }),
  ).toBeVisible();
  await destination(page, 'Maps');
  await expect(page.getByTestId('location-card')).toHaveCount(2);
  await destination(page, 'Files');
  await page
    .getByLabel('Import file format', { exact: true })
    .selectOption('workspace');
  await page
    .getByLabel('Import workspace or locations', { exact: true })
    .setInputFiles({
      name: 'saved.json',
      mimeType: 'application/json',
      buffer: Buffer.from(original),
    });
  await expect(
    page.getByRole('status').filter({ hasText: 'Import complete.' }),
  ).toBeVisible();
  await destination(page, 'Maps');
  await expect(page.getByTestId('location-card')).toHaveCount(1);
  await destination(page, 'Saved');
  await page
    .getByRole('button', { name: 'Restore previous save', exact: true })
    .click();
  await expect(page.getByTestId('location-card')).toHaveCount(2);
  await expect(
    page.getByTestId('location-card').filter({ hasText: 'Harbour, east' }),
  ).toHaveCount(1);
});

test('a delayed earlier upload cannot replace the latest file selection', async ({
  page,
}) => {
  await page.goto('/#new');
  await addPoint(page, 'Original stop', '23', '72');
  await destination(page, 'Files');
  const original = await downloadedText(
    page,
    'Export workspace JSON',
    'geolens-workspace.json',
  );
  // Hold the browser File read after obtaining genuine uploaded bytes. This
  // reproduces slow disk reads without substituting parsing or application state.
  await page.evaluate(() => {
    const read = File.prototype.text;
    const control = window as Window & { releaseUpload?: () => void };
    File.prototype.text = async function () {
      const text = await read.call(this);
      if (this.name === 'slow.json') {
        await new Promise<void>((resolve) => {
          control.releaseUpload = resolve;
        });
      }
      return text;
    };
  });
  await page
    .getByLabel('Import workspace or locations', { exact: true })
    .setInputFiles({
      name: 'slow.json',
      mimeType: 'application/json',
      buffer: Buffer.from(original),
    });
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          typeof (window as Window & { releaseUpload?: () => void })
            .releaseUpload,
      ),
    )
    .toBe('function');
  await page
    .getByLabel('Import file format', { exact: true })
    .selectOption('csv');
  await page
    .getByLabel('Import workspace or locations', { exact: true })
    .setInputFiles({
      name: 'latest.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from('name,latitude,longitude\nLatest stop,25,75\n'),
    });
  await expect(
    page.getByRole('status').filter({ hasText: 'Import complete.' }),
  ).toBeVisible();
  await page.evaluate(() => {
    (window as Window & { releaseUpload?: () => void }).releaseUpload?.();
  });
  const exported = JSON.parse(
    await downloadedText(
      page,
      'Export workspace JSON',
      'geolens-workspace.json',
    ),
  );
  expect(
    exported.workspace.places.map((place: { name: string }) => place.name),
  ).toEqual(['Original stop', 'Latest stop']);
});

test('blocked local storage leaves saved tools usable for session exports', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new DOMException('Storage blocked', 'SecurityError');
      },
    });
  });
  await page.goto('/#new');
  await addPoint(page, 'Session stop', '23', '72');
  await destination(page, 'Files');
  await expect(
    page
      .getByRole('status')
      .filter({ hasText: 'Browser storage is unavailable.' }),
  ).toBeVisible();
  const exported = JSON.parse(
    await downloadedText(
      page,
      'Export workspace JSON',
      'geolens-workspace.json',
    ),
  );
  expect(exported.workspace.places).toEqual([
    expect.objectContaining({ name: 'Session stop' }),
  ]);
  await destination(page, 'Saved');
  await page
    .getByRole('button', {
      name: 'Recover collection from current workspace',
      exact: true,
    })
    .click();
  await expect(
    page
      .getByRole('status')
      .filter({ hasText: 'Recovery could not be stored.' }),
  ).toBeVisible();
});

test.use({ serviceWorkers: 'block' });
