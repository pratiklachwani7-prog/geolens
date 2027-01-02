import { test, expect, type Page } from '@playwright/test';
import saved from '../fixtures/saved-maps.json' with { type: 'json' };
import { openTask, sizeTaskSheet } from '../task-navigation';

/**
 * Real touch events sent through the browser. This is emulation: it exercises
 * the gesture code, not a physical phone's screen, keyboard or browser bars.
 */
test.use({
  serviceWorkers: 'block',
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
});
test.skip(
  ({ browserName }) => browserName !== 'chromium',
  'Raw multi-finger events need the Chromium protocol.',
);
test.beforeEach(async ({ page }) => {
  await page.route('**/*', (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1'
      ? route.continue()
      : route.abort('blockedbyclient'),
  );
  await page.addInitScript((raw) => {
    if (!localStorage.getItem('geolens.workspace.v1'))
      localStorage.setItem('geolens.workspace.v1', raw);
  }, JSON.stringify(map));
  await page.goto('/');
  await expect(page.locator('.geolens-marker')).toHaveCount(16);
});

const map = structuredClone(saved.main);
// Enough places that the list has to scroll on a phone.
for (let i = 0; i < 12; i++)
  map.places.push({
    ...map.places[0],
    id: `touch:${i}`,
    name: `Touch stop ${i}`,
    lat: 15 + i,
    lon: 76 + (i % 4),
  });
type Point = { x: number; y: number };
async function gesture(page: Page, from: Point[], to: Point[], steps = 12) {
  const client = await page.context().newCDPSession(page);
  const points = (t: number) =>
    from.map((p, id) => ({
      id,
      x: p.x + (to[id].x - p.x) * t,
      y: p.y + (to[id].y - p.y) * t,
    }));
  await client.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: points(0),
  });
  for (let i = 1; i <= steps; i++) {
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: points(i / steps),
    });
    await page.waitForTimeout(16);
  }
  await client.send('Input.dispatchTouchEvent', {
    type: 'touchEnd',
    touchPoints: [],
  });
  await client.detach();
}
const camera = (page: Page) =>
  page.evaluate(
    () => JSON.parse(localStorage.getItem('geolens.workspace.v1')!).camera,
  );
/** A clear part of the map, above the task sheet. */
async function mapPoint(page: Page) {
  const map = (await page.locator('.leaflet-container').boundingBox())!;
  const sheet = (await page.locator('#workspace-panel').boundingBox())!;
  const bottom = Math.min(map.y + map.height, sheet.y);
  return { x: map.x + map.width / 2, y: (map.y + bottom) / 2 };
}

test('two fingers zoom the map both ways and one finger moves it, without zooming or scrolling the page', async ({
  page,
}) => {
  await sizeTaskSheet(page, 'Minimize details sheet');
  const start = await camera(page);
  const { x, y } = await mapPoint(page);
  await gesture(
    page,
    [
      { x: x - 30, y },
      { x: x + 30, y },
    ],
    [
      { x: x - 130, y },
      { x: x + 130, y },
    ],
  );
  await expect
    .poll(async () => (await camera(page)).zoom)
    .toBeGreaterThan(start.zoom);
  await page.waitForTimeout(400);
  const near = await camera(page);
  await gesture(
    page,
    [
      { x: x - 130, y },
      { x: x + 130, y },
    ],
    [
      { x: x - 30, y },
      { x: x + 30, y },
    ],
  );
  await expect
    .poll(async () => (await camera(page)).zoom)
    .toBeLessThan(near.zoom);
  await page.waitForTimeout(400);
  const before = await camera(page);
  await gesture(page, [{ x, y }], [{ x: x - 110, y: y + 60 }]);
  await expect
    .poll(async () => (await camera(page)).lon)
    .toBeGreaterThan(before.lon);
  const after = await camera(page);
  expect(after.lat).toBeGreaterThan(before.lat);
  expect(after.zoom).toBe(before.zoom);
  expect(
    await page.evaluate(() => [window.visualViewport!.scale, window.scrollY]),
  ).toEqual([1, 0]);
});

test('a finger drags the sheet between sizes and scrolls the list without moving the map', async ({
  page,
}) => {
  await openTask(page, 'Workspace');
  const pane = page.locator('#workspace-panel');
  const handle = page.getByRole('separator', { name: 'Resize task sheet' });
  const grip = async () => {
    const box = (await handle.boundingBox())!;
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  };
  const before = await camera(page);
  let from = await grip();
  await gesture(page, [from], [{ x: from.x, y: 120 }]);
  await expect(pane).toHaveAttribute('data-sheet', 'expanded');
  await page.waitForTimeout(350);
  from = await grip();
  await gesture(page, [from], [{ x: from.x, y: 800 }]);
  await expect(pane).toHaveAttribute('data-sheet', 'peek');
  await page.waitForTimeout(350);
  await openTask(page, 'Workspace');
  await page.waitForTimeout(350);
  const card = (await page.getByTestId('location-card').first().boundingBox())!;
  const nav = (await page
    .getByRole('navigation', { name: 'Main navigation' })
    .boundingBox())!;
  const y = card.y + 30;
  expect(y).toBeLessThan(nav.y);
  const scrolled = () =>
    page.evaluate(() =>
      Math.max(
        ...[
          ...document.querySelectorAll('#workspace-panel, #workspace-panel *'),
        ].map((e) => e.scrollTop),
      ),
    );
  const resized = await camera(page);
  const tolerance = (2 * 360) / (256 * 2 ** before.zoom);
  expect(resized.zoom).toBe(before.zoom);
  expect(Math.abs(resized.lat - before.lat)).toBeLessThan(tolerance);
  expect(Math.abs(resized.lon - before.lon)).toBeLessThan(tolerance);
  await gesture(page, [{ x: 200, y }], [{ x: 200, y: y - 200 }]);
  await expect.poll(scrolled).toBeGreaterThan(0);
  expect(await camera(page)).toEqual(resized);
});

test('turning the phone keeps the open task, the selected place and the map position', async ({
  page,
}) => {
  await openTask(page, 'Workspace');
  const name = saved.main.places[0].name;
  await page
    .getByTestId('location-card')
    .filter({ hasText: name })
    .getByRole('button')
    .first()
    .tap();
  await page.waitForTimeout(700);
  const before = await camera(page);
  const selected = () =>
    page.locator('.geolens-marker .selected, .geolens-marker.selected').count();
  const count = await selected();
  for (const size of [
    { width: 844, height: 390 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(size);
    await page.waitForTimeout(400);
    const now = await camera(page);
    expect(now.zoom).toBe(before.zoom);
    // At most two screen pixels at this zoom, and no drift when turned back.
    const tolerance = (2 * 360) / (256 * 2 ** before.zoom);
    expect(Math.abs(now.lat - before.lat)).toBeLessThan(tolerance);
    expect(Math.abs(now.lon - before.lon)).toBeLessThan(tolerance);
    expect(await selected()).toBe(count);
    await expect(page.locator('#workspace-panel')).toBeInViewport();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
});

test('a field stays visible while typing when the on-screen keyboard takes half the screen', async ({
  page,
}) => {
  await openTask(page, 'Search');
  await page.getByRole('button', { name: 'Coordinates', exact: true }).tap();
  const field = page.getByLabel('Longitude', { exact: true });
  await field.tap();
  // Phones report the keyboard by shrinking the visual viewport only.
  await page.evaluate(() => {
    const viewport = window.visualViewport!;
    Object.defineProperty(viewport, 'height', {
      configurable: true,
      value: 430,
    });
    viewport.dispatchEvent(new Event('resize'));
  });
  await page.keyboard.type('73.5');
  await expect(field).toHaveValue('73.5');
  await expect
    .poll(async () => {
      const box = (await field.boundingBox())!;
      return box.y >= 0 && box.y + box.height <= 430;
    })
    .toBe(true);
});
