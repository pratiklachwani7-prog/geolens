import { test, expect } from '@playwright/test';
import { initialWorkspace } from '../../src/domain/workspace';
import { openTask } from '../task-navigation';
import AxeBuilder from '@axe-core/playwright';

test.use({ serviceWorkers: 'block' });
test.beforeEach(async ({ context }) => {
  await context.route('**/*', (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1'
      ? route.continue()
      : route.abort('blockedbyclient'),
  );
});

test('saved dark preference is applied before the application module executes', async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      'geolens.preferences.v1',
      JSON.stringify({ theme: 'dark', units: 'km' }),
    ),
  );
  let release = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/assets/index-*.js', async (route) => {
    await gate;
    await route.continue();
  });
  try {
    await page.goto('/', { waitUntil: 'commit' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('#root')).toBeEmpty();
    await expect
      .poll(() =>
        page.evaluate(
          () => getComputedStyle(document.documentElement).colorScheme,
        ),
      )
      .toBe('dark');
  } finally {
    release();
  }
  await expect(page.locator('.map-canvas')).toHaveCount(1);
});

test('system theme follows the device while explicit choices preserve workspace and marker identity', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  const w = initialWorkspace();
  w.settings.theme = 'grid';
  await page.addInitScript((w) => {
    localStorage.setItem(
      'geolens.preferences.v1',
      JSON.stringify({ theme: 'system', units: 'km' }),
    );
    if (!localStorage.getItem('geolens.workspace.v1'))
      localStorage.setItem('geolens.workspace.v1', JSON.stringify(w));
  }, w);
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page
    .getByRole('button', { name: 'Try five Indian cities', exact: true })
    .click();
  await expect(page.locator('.geolens-marker')).toHaveCount(5);
  const marker = await page.locator('.geolens-marker').first().elementHandle();
  const before = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('geolens.workspace.v1')!),
  );
  await openTask(page, 'Settings');
  await expect(page.getByLabel('App theme', { exact: true })).toHaveValue(
    'system',
  );
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByLabel('App theme', { exact: true }).selectOption('dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect
    .poll(() =>
      page
        .locator('.app-header')
        .evaluate((el) => getComputedStyle(el).transitionDuration),
    )
    .toBe('0.2s');
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await expect
    .poll(() =>
      page
        .locator('.app-header')
        .evaluate((el) => getComputedStyle(el).transitionDuration),
    )
    .toBe('0s');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(await marker!.evaluate((el) => el.isConnected)).toBe(true);
  expect(
    await page.evaluate(() =>
      JSON.parse(localStorage.getItem('geolens.workspace.v1')!),
    ),
  ).toEqual(before);
});

test('routine feedback expires within two seconds while actionable configuration errors remain dismissible', async ({
  page,
}) => {
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 1000));
  await page.goto('/');
  await page
    .getByRole('button', { name: 'Try five Indian cities', exact: true })
    .click();
  await expect(page.locator('.announcements')).toContainText(
    'Five example city centers added',
  );
  await page.clock.runFor(1700);
  await expect(page.locator('.announcements')).toContainText(
    'Five example city centers added',
  );
  await page.clock.runFor(301);
  await expect(page.locator('.announcements')).toBeEmpty({ timeout: 200 });
  await page.route('**/config.json', (route) =>
    route.fulfill({ status: 503, body: 'Owned fixture outage' }),
  );
  await page.reload();
  await expect(page.locator('.announcements')).toContainText(
    'Provider configuration could not load',
  );
  await page.getByRole('button', { name: 'Save map', exact: true }).click();
  await expect(page.locator('.announcements')).toContainText(
    'Provider configuration could not load',
  );
  await page.clock.runFor(6000);
  await expect(page.locator('.announcements')).toContainText(
    'Provider configuration could not load',
  );
  await page
    .getByRole('button', { name: 'Dismiss notification', exact: true })
    .click();
  await expect(page.locator('.announcements')).toBeEmpty();
  await expect(page.locator('.geolens-marker')).toHaveCount(5);
});

test('changing detailed map theme retains its renderer, camera and every place marker', async ({
  page,
  context,
}) => {
  const styles: string[] = [];
  await context.route('https://tiles.openfreemap.org/**', (route) => {
    const name = new URL(route.request().url()).pathname;
    styles.push(name);
    return route.fulfill({
      headers: { 'access-control-allow-origin': '*' },
      json: {
        version: 8,
        sources: {},
        layers: [
          {
            id: 'owned-background',
            type: 'background',
            paint: {
              'background-color': name.endsWith('/dark')
                ? '#20323f'
                : '#e3edf0',
            },
          },
        ],
      },
    });
  });
  await page.goto('/');
  await page
    .getByRole('button', { name: 'Try five Indian cities', exact: true })
    .click();
  await page
    .getByRole('combobox', { name: 'Map basemap', exact: true })
    .selectOption('detail');
  await expect(
    page.getByText('Detailed map ready', { exact: true }),
  ).toBeAttached();
  const renderer = await page.locator('.maplibregl-canvas').elementHandle();
  const marker = await page.locator('.geolens-marker').first().elementHandle();
  const workspace = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('geolens.workspace.v1')!),
  );
  await openTask(page, 'Settings');
  await page.getByLabel('App theme', { exact: true }).selectOption('dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(
    page.getByText('Detailed map ready', { exact: true }),
  ).toBeAttached();
  expect(styles).toEqual(['/styles/positron', '/styles/dark']);
  expect(await renderer!.evaluate((el) => el.isConnected)).toBe(true);
  expect(await marker!.evaluate((el) => el.isConnected)).toBe(true);
  await expect(page.locator('.maplibregl-canvas')).toHaveCount(1);
  expect(
    await page.evaluate(() =>
      JSON.parse(localStorage.getItem('geolens.workspace.v1')!),
    ),
  ).toEqual(workspace);
});

test('theme transition keeps header and primary navigation readable at its midpoint', async ({
  page,
}) => {
  await page.goto('/');
  await openTask(page, 'Settings');
  for (const theme of ['dark', 'light']) {
    await page.getByLabel('App theme', { exact: true }).selectOption(theme);
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    await page.evaluate(async () => {
      await new Promise((resolve) => requestAnimationFrame(resolve));
      for (const animation of document.getAnimations()) {
        if (animation instanceof CSSTransition) {
          animation.pause();
          animation.currentTime = 100;
        }
      }
    });
    expect(
      (
        await new AxeBuilder({ page })
          .include('.app-header')
          .include('.nav-rail')
          .withRules(['color-contrast'])
          .analyze()
      ).violations,
    ).toEqual([]);
    await page.evaluate(() =>
      document.getAnimations().forEach((animation) => animation.finish()),
    );
  }
});

for (const width of [360, 1280])
  test(`simultaneous map notices never cover each other or the controls at ${width}px`, async ({
    page,
    context,
  }) => {
    const w = initialWorkspace();
    w.settings.mode = 'all';
    w.settings.theme = 'standard';
    w.places = Array.from({ length: 60 }, (_, i) => ({
      id: `p${i}`,
      name: `Point ${i}`,
      lat: 20 + i / 20,
      lon: 75 + i / 20,
      sequence: i,
      kind: 'custom',
      admin: '',
      countryCode: '',
      custom: true,
    }));
    await context.route('**/*', (route) =>
      new URL(route.request().url()).hostname === '127.0.0.1'
        ? route.continue()
        : route.abort('blockedbyclient'),
    );
    await page.addInitScript((value) => {
      localStorage.setItem('geolens.workspace.v1', JSON.stringify(value));
    }, w);
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    await expect(page.getByText(/Some map tiles could not load/)).toBeVisible();
    await expect(page.locator('.boundary-notice').first()).toBeVisible();
    const overlaps = await page.evaluate(() => {
      const items = [
        '.map-notice',
        '.boundary-notice',
        '.leaflet-control-zoom',
        '.leaflet-control-attribution',
        '.leaflet-control-scale',
        '.map-menu > summary',
        '.basemap-control',
      ].flatMap((selector) =>
        [...document.querySelectorAll(selector)].map((element) => ({
          selector,
          box: element.getBoundingClientRect(),
        })),
      );
      return items.flatMap((a, i) =>
        items
          .slice(i + 1)
          .filter(
            (b) =>
              a.box.left < b.box.right - 1 &&
              b.box.left < a.box.right - 1 &&
              a.box.top < b.box.bottom - 1 &&
              b.box.top < a.box.bottom - 1,
          )
          .map((b) => `${a.selector} over ${b.selector}`),
      );
    });
    expect(overlaps).toEqual([]);
    await page.getByText('Map actions', { exact: true }).click();
    await expect(
      page.getByRole('button', { name: 'India view', exact: true }),
    ).toBeVisible();
    await page.getByRole('combobox', { name: 'Map basemap' }).focus();
    await expect(
      page.getByRole('button', { name: 'India view', exact: true }),
    ).toBeHidden();
  });

test('the first place and its row actions are reachable on a phone without scrolling', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page
    .getByRole('button', { name: 'Try five Indian cities', exact: true })
    .click();
  await openTask(page, 'Maps');
  const row = page.locator('[data-location-id]').first();
  const box = (locator: ReturnType<typeof row.locator>) =>
    locator.evaluate((element) => element.getBoundingClientRect().toJSON());
  const nav = await box(
    page.getByRole('navigation', { name: 'Main navigation' }),
  );
  expect((await box(row.locator('.place-main'))).bottom).toBeLessThan(nav.top);
  await row.locator('.place-focus').click();
  await expect(
    page.getByRole('button', { name: 'Clear place focus', exact: true }),
  ).toBeVisible();
  expect((await box(row.locator('.place-main'))).bottom).toBeLessThan(nav.top);
  const focus = await box(row.locator('.place-focus')),
    more = await box(row.locator('.place-more > summary'));
  expect(Math.abs(focus.top - more.top)).toBeLessThanOrEqual(1);
});
