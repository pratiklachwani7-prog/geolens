import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import saved from '../fixtures/saved-maps.json' with { type: 'json' };
import {
  basemapMenu,
  chooseBasemap,
  openMapActions,
  openTask,
} from '../task-navigation';

test.use({ serviceWorkers: 'block', acceptDownloads: true });
const KEY = 'geolens.workspace.v1';
const PIXEL = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
);

async function start(
  page: Page,
  map: unknown,
  tiles: 'allow' | 'refuse' = 'allow',
) {
  await page.route('**/*', (route) => {
    const { hostname } = new URL(route.request().url());
    if (hostname === '127.0.0.1') return route.continue();
    if (hostname === 'tile.openstreetmap.org')
      return route.fulfill({
        body: PIXEL,
        contentType: 'image/png',
        headers: {
          // Playwright adds a permissive header when none is given.
          'access-control-allow-origin':
            tiles === 'allow' ? '*' : 'https://elsewhere.invalid',
        },
      });
    return route.abort('blockedbyclient');
  });
  await page.addInitScript(
    ([key, raw]) => {
      if (raw && !localStorage.getItem(key)) localStorage.setItem(key, raw);
    },
    [KEY, map ? JSON.stringify(map) : ''],
  );
  await page.goto('/');
  if (map) await expect(page.locator('.geolens-marker')).toHaveCount(4);
}
async function openShare(page: Page) {
  await openMapActions(page);
  await page
    .getByRole('button', { name: 'Export or share', exact: true })
    .click();
  return page.getByRole('dialog', { name: 'Export or share' });
}
async function savePicture(page: Page, format: 'PNG' | 'PDF') {
  const waiting = page.waitForEvent('download');
  await page
    .getByRole('button', { name: `Save ${format}`, exact: true })
    .click();
  const download = await waiting;
  return { name: download.suggestedFilename(), path: await download.path() };
}
/** Counts exact-color pixels without adding an image library. */
function countColor(path: string, hex: string) {
  const file = readFileSync(path);
  const width = file.readUInt32BE(16),
    height = file.readUInt32BE(20),
    channels = file[25] === 6 ? 4 : 3;
  const data: Buffer[] = [];
  for (let at = 8; at < file.length;) {
    const length = file.readUInt32BE(at);
    if (file.toString('latin1', at + 4, at + 8) === 'IDAT')
      data.push(file.subarray(at + 8, at + 8 + length));
    at += length + 12;
  }
  const raw = inflateSync(Buffer.concat(data)),
    stride = width * channels;
  const rows = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    for (let x = 0; x < stride; x++) {
      const at = y * stride + x;
      const left = x >= channels ? rows[at - channels] : 0,
        up = y ? rows[at - stride] : 0,
        corner = x >= channels && y ? rows[at - stride - channels] : 0;
      let add = 0;
      if (filter === 1) add = left;
      else if (filter === 2) add = up;
      else if (filter === 3) add = (left + up) >> 1;
      else if (filter === 4) {
        const p = left + up - corner;
        const a = Math.abs(p - left),
          b = Math.abs(p - up),
          c = Math.abs(p - corner);
        add = a <= b && a <= c ? left : b <= c ? up : corner;
      }
      rows[at] = (raw[y * (stride + 1) + 1 + x] + add) & 255;
    }
  }
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  let count = 0;
  for (let i = 0; i < rows.length; i += channels)
    if (rows[i] === r && rows[i + 1] === g && rows[i + 2] === b) count++;
  return { count, width, height };
}

test('a picture shows visible groups and never a deleted or hidden one', async ({
  page,
}) => {
  await start(page, saved.main);
  await openShare(page);
  await page.getByLabel('Map title (optional)').fill('Gujarat trip');
  const first = await savePicture(page, 'PNG');
  expect(first.name).toBe('Gujarat-trip.png');
  const view = (await page.locator('.map-canvas').boundingBox())!;
  const before = countColor(first.path, '#d65b4b');
  expect(before.width).toBe(Math.round(view.width * 2));
  expect(before.height).toBeGreaterThan(view.height * 2);
  expect(before.count).toBeGreaterThan(50);
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await openTask(page, 'Layers');
  await page.getByRole('button', { name: /^Select group East / }).click();
  await page.getByRole('button', { name: 'Ungroup & remove East' }).click();
  await page.getByRole('button', { name: 'Confirm group removal' }).click();
  await openShare(page);
  const after = countColor((await savePicture(page, 'PNG')).path, '#d65b4b');
  expect(after.count).toBe(0);
});

test('a PDF is one valid page with a readable title', async ({ page }) => {
  await start(page, saved.main);
  await openShare(page);
  await page.getByLabel('Map title (optional)').fill('Map');
  const { name, path } = await savePicture(page, 'PDF');
  expect(name).toBe('Map.pdf');
  const text = readFileSync(path).toString('latin1');
  expect(text.startsWith('%PDF-1.4')).toBe(true);
  expect(text.trimEnd().endsWith('%%EOF')).toBe(true);
  expect(text).toContain('/Title <feff004d00610070>');
  expect(text.match(/\/Type \/Page /g)).toHaveLength(1);
});

test('street tiles export when allowed, and a refusal saves nothing and offers Atlas', async ({
  page,
}) => {
  const streets = structuredClone(saved.main);
  streets.settings.theme = 'standard';
  await start(page, streets);
  await expect(page.getByText('Loading map tiles…')).toBeHidden();
  await openShare(page);
  expect((await savePicture(page, 'PNG')).name).toBe('geolens-map.png');
  await page.unroute('**/*');
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await page.evaluate(() => localStorage.clear());
  await start(page, streets, 'refuse');
  await expect(page.getByText('Loading map tiles…')).toBeHidden();
  await openShare(page);
  let downloads = 0;
  page.on('download', () => downloads++);
  await page.getByRole('button', { name: 'Save PNG', exact: true }).click();
  await expect(page.getByText(/did not allow/)).toBeVisible();
  expect(downloads).toBe(0);
  await page.getByRole('button', { name: 'Switch to Atlas' }).click();
  await expect(basemapMenu(page)).toHaveAttribute('data-basemap', 'atlas');
  expect((await savePicture(page, 'PNG')).name).toBe('geolens-map.png');
});

test('a link opens as a new map after agreement and keeps the current map', async ({
  page,
  context,
  browserName,
}) => {
  // Only Chromium lets a test grant clipboard access; elsewhere record what the app copies.
  if (browserName === 'chromium')
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  else
    await page.addInitScript(() => {
      let copied = '';
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: async (text: string) => void (copied = text),
          readText: async () => copied,
        },
      });
    });
  const own = structuredClone(saved.main);
  own.places[3].custom = true;
  await start(page, own);
  await openShare(page);
  await page.getByRole('button', { name: 'Editable map' }).click();
  await expect(page.getByText(/The link holds 3 places/)).toBeVisible();
  await page.getByLabel(/Include my 1 own pin/).check();
  await expect(page.getByText(/The link holds 4 places/)).toBeVisible();
  await page.getByLabel('Map title (optional)').fill('Gujarat trip');
  await page.getByRole('button', { name: 'Copy link', exact: true }).click();
  await expect(page.getByText(/Link copied/)).toBeVisible();
  const link = await page.evaluate(() => navigator.clipboard.readText());

  const friend = await context.browser()!.newContext({
    serviceWorkers: 'block',
  });
  const other = await friend.newPage();
  const sent: string[] = [];
  other.on('request', (r) => sent.push(r.url()));
  await start(other, { ...saved.legacy, places: saved.legacy.places });
  await other.goto(link);
  const dialog = other.getByRole('dialog', { name: 'Open “Gujarat trip”?' });
  await expect(dialog).toContainText('4 places, 2 groups and 0 trains');
  expect(new URL(other.url()).hash).toBe('#map');
  expect(sent.some((url) => url.includes('share='))).toBe(false);
  await dialog.getByRole('button', { name: 'Open shared map' }).click();
  await expect(other.locator('.geolens-marker')).toHaveCount(4);
  const library = await other.evaluate(() =>
    JSON.parse(localStorage.getItem('geolens.library.v1')!),
  );
  expect(library.entries.map((e: { name: string }) => e.name)).toEqual([
    'My map',
    'Gujarat trip',
  ]);
  expect(library.entries[0].workspace.places).toHaveLength(4);
  expect(library.entries[1].workspace.groups[0].pointIds).toHaveLength(3);
  await friend.close();
});

test('a damaged link changes nothing and says so', async ({ page }) => {
  await start(page, saved.main);
  await page.evaluate(() => (location.hash = 'share=1.AAAA'));
  await expect(page.getByText(/incomplete or damaged/)).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.geolens-marker')).toHaveCount(4);
});

for (const [width, height] of [
  [360, 640],
  [1280, 800],
] as const)
  test(`the export dialog is accessible and fits at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await start(page, saved.main);
    const dialog = await openShare(page);
    for (const task of ['Picture', 'Editable map']) {
      await dialog.getByRole('button', { name: task, exact: true }).click();
      const box = (await dialog.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
      expect(box.y + box.height).toBeLessThanOrEqual(height);
      const result = await new AxeBuilder({ page })
        .include('.share-dialog')
        .analyze();
      expect(result.violations.map((v) => v.id)).toEqual([]);
    }
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

test('a colorful basemap is remembered, survives a theme change and exports', async ({
  page,
}) => {
  const styles: string[] = [];
  await start(page, saved.main);
  await page.route('https://tiles.openfreemap.org/styles/**', (route) => {
    styles.push(new URL(route.request().url()).pathname);
    return route.fulfill({
      json: {
        version: 8,
        sources: {},
        layers: [
          {
            id: 'fixture',
            type: 'background',
            paint: { 'background-color': '#b7e3c0' },
          },
        ],
      },
      headers: { 'access-control-allow-origin': '*' },
    });
  });
  const ready = page.getByText('Detailed map ready', { exact: true });
  await chooseBasemap(page, 'Detailed');
  await expect(ready).toBeAttached();
  await page.reload();
  await expect(basemapMenu(page)).toHaveAttribute('data-basemap', 'liberty');
  await expect(ready).toBeAttached();
  await openTask(page, 'Settings');
  await page.getByLabel('App theme', { exact: true }).selectOption('dark');
  await expect(ready).toBeAttached();
  expect(new Set(styles)).toEqual(new Set(['/styles/liberty']));
  await openShare(page);
  const picture = await savePicture(page, 'PNG');
  const { count, width, height } = countColor(picture.path, '#b7e3c0');
  expect(count).toBeGreaterThan(width * height * 0.3);
});
