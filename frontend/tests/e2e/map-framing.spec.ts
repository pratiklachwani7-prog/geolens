import { expect, test } from '@playwright/test';
import { openTask } from '../task-navigation';

test.use({ serviceWorkers: 'block' });
test.beforeEach(async ({ context }) => {
  await context.route('**/*', (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1'
      ? route.continue()
      : route.abort('blockedbyclient'),
  );
});

for (const [width, height] of [
  [360, 740],
  [390, 844],
  [820, 1180],
  [1280, 800],
] as const)
  test(`added places are framed clear of the map buttons at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await openTask(page, 'Search');
    await page.getByRole('button', { name: 'Try five Indian cities' }).click();
    const pins = page.locator('.leaflet-marker-pane .leaflet-marker-icon');
    await expect(pins).toHaveCount(5);
    const covered = () =>
      page.evaluate(() => {
        const box = (e: Element) => e.getBoundingClientRect();
        const map = box(document.querySelector('.leaflet-container')!);
        const controls = [
          ...document.querySelectorAll(
            '.map-toolbar summary, .leaflet-control-zoom',
          ),
        ].map(box);
        return [...document.querySelectorAll('.leaflet-marker-icon')].filter(
          (pin) => {
            const p = box(pin);
            return (
              p.top < map.top ||
              p.bottom > map.bottom ||
              p.left < map.left ||
              p.right > map.right ||
              controls.some(
                (c) =>
                  p.left < c.right &&
                  p.right > c.left &&
                  p.top < c.bottom &&
                  p.bottom > c.top,
              )
            );
          },
        ).length;
      });
    await expect.poll(covered).toBe(0);
    // Pins that are framed too far out cover each other and cannot be tapped.
    const closest = await pins.evaluateAll((elements) => {
      const at = elements.map((e) => {
        const r = e.getBoundingClientRect();
        return [r.x, r.y];
      });
      return Math.min(
        ...at.flatMap(([x, y], i) =>
          at.slice(i + 1).map(([a, b]) => Math.hypot(a - x, b - y)),
        ),
      );
    });
    expect(closest).toBeGreaterThanOrEqual(24);
  });

test('a failed map style can be hidden and does not return while moving the map', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Try five Indian cities' }).click();
  const notice = page.getByText('Some map tiles could not load.');
  await expect(notice).toBeVisible();
  await page.getByRole('button', { name: 'Hide tile notice' }).click();
  await expect(notice).toBeHidden();
  const map = page.locator('.map-canvas');
  await map.focus();
  const before = await page.locator('.leaflet-map-pane').getAttribute('style');
  await page.keyboard.press('ArrowRight');
  await expect
    .poll(() => page.locator('.leaflet-map-pane').getAttribute('style'))
    .not.toBe(before);
  await page.waitForTimeout(600); // Time for the new tiles to fail as well.
  await expect(notice).toBeHidden();
});

for (const scheme of ['light', 'dark'] as const)
  test(`the focus icon in each place row is visible in ${scheme} mode`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto('/');
    await page.getByRole('button', { name: 'Try five Indian cities' }).click();
    const ratio = await page
      .locator('.place-focus')
      .first()
      .evaluate((button) => {
        const light = (color: string) => {
          const [r, g, b] = color
            .match(/[\d.]+/g)!
            .slice(0, 3)
            .map((v) => {
              const c = Number(v) / 255;
              return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
            });
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        let surface: Element = button;
        while (
          /, 0\)$|transparent/.test(getComputedStyle(surface).backgroundColor)
        )
          surface = surface.parentElement!;
        const [a, b] = [
          light(getComputedStyle(button.querySelector('path')!).stroke),
          light(getComputedStyle(surface).backgroundColor),
        ];
        return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      });
    expect(ratio).toBeGreaterThanOrEqual(3);
  });
