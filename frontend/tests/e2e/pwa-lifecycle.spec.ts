import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

test('warmed local shell survives offline reload without caching map, config or user data', async ({
  page,
  context,
  browserName,
}) => {
  test.skip(
    browserName !== 'chromium',
    'Service worker offline lifecycle is verified in Chromium; other engines retain normal online journeys.',
  );
  await page.route('https://tile.openstreetmap.org/**', (r) => r.abort());
  await page.route('https://photon.komoot.io/**', (r) => r.abort());
  await page.goto('/#new');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await page.getByRole('button', { name: 'Coordinates', exact: true }).click();
  await page.getByLabel('Point name').fill('Offline stop');
  await page.getByLabel('Latitude', { exact: true }).fill('20');
  await page.getByLabel('Longitude', { exact: true }).fill('73');
  await page.getByRole('button', { name: 'Add point', exact: true }).click();
  await page.evaluate(() => document.fonts.ready);
  await expect
    .poll(() =>
      page.evaluate(async () => {
        const cache = await caches.open(
          (await caches.keys()).find((k) => k.startsWith('geolens-shell:'))!,
        );
        return (await cache.keys()).some((r) => r.url.endsWith('.js'));
      }),
    )
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByTestId('location-card')).toContainText('Offline stop');
  const keys = await page.evaluate(async () => {
    const names = await caches.keys();
    return (
      await Promise.all(
        names
          .filter((n) => n.startsWith('geolens-shell:'))
          .map(async (n) =>
            (await (await caches.open(n)).keys()).map((r) => r.url),
          ),
      )
    ).flat();
  });
  expect(keys.length).toBeGreaterThan(1);
  expect(keys.every((url) => new URL(url).hostname === '127.0.0.1')).toBe(true);
  // An exact allow-list: only the page, built code, fonts and icons may be stored.
  // Built files can carry module names such as "workspace", which are code, not data.
  const shellFile =
    /^\/(index\.html|theme-init\.js|assets\/[\w.-]+\.(js|css)|fonts\/[\w.-]+\.woff2?|icons\/icon-(192|512)\.png)?$/;
  expect(keys.filter((url) => !shellFile.test(new URL(url).pathname))).toEqual(
    [],
  );
  expect(keys.filter((url) => new URL(url).search)).toEqual([]);
  await context.setOffline(false);
});

test('an updated worker waits for editing tabs to close and preserves local work and unrelated caches', async ({
  page,
  context,
  browserName,
}) => {
  test.skip(
    browserName !== 'chromium',
    'Passive update lifecycle is verified in Chromium.',
  );
  const source = readFileSync('public/sw.js', 'utf8');
  const version = /const VERSION = '[^']+';/;
  expect(source).toMatch(version);
  let revision = 1;
  await context.route('**/sw.js', (r) =>
    r.fulfill({
      contentType: 'application/javascript',
      body: source.replace(version, `const VERSION = 'lifecycle-${revision}';`),
    }),
  );
  await page.route('https://tile.openstreetmap.org/**', (r) => r.abort());
  await context.route('https://photon.komoot.io/**', (r) => r.abort());
  await page.goto('/#new');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    await caches.open('unrelated-fixture');
  });
  await page.reload();
  await page.getByRole('button', { name: 'Coordinates', exact: true }).click();
  await page.getByLabel('Point name').fill('Keep across updates');
  await page.getByLabel('Latitude', { exact: true }).fill('20');
  await page.getByLabel('Longitude', { exact: true }).fill('73');
  await page.getByRole('button', { name: 'Add point', exact: true }).click();
  const other = await context.newPage();
  await other.route('https://tile.openstreetmap.org/**', (r) => r.abort());
  await other.goto('/#map');
  let reloads = 0;
  page.on('framenavigated', (frame) => {
    if (frame === page.mainFrame()) reloads++;
  });
  revision = 2;
  await page.evaluate(async () => {
    await (await navigator.serviceWorker.ready).update();
  });
  await expect
    .poll(() =>
      page.evaluate(
        async () => !!(await navigator.serviceWorker.ready).waiting,
      ),
    )
    .toBe(true);
  await expect(page.getByTestId('location-card')).toContainText(
    'Keep across updates',
  );
  expect(reloads).toBe(0);
  await other.close();
  await expect
    .poll(() =>
      page.evaluate(
        async () => !!(await navigator.serviceWorker.ready).waiting,
      ),
    )
    .toBe(true);
  await page.close();
  const reopened = await context.newPage();
  await reopened.route('https://tile.openstreetmap.org/**', (r) => r.abort());
  await reopened.goto('/#new');
  await expect(reopened.getByTestId('location-card')).toContainText(
    'Keep across updates',
  );
  await expect
    .poll(() =>
      reopened.evaluate(
        async () => !(await navigator.serviceWorker.ready).waiting,
      ),
    )
    .toBe(true);
  expect(await reopened.evaluate(() => caches.has('unrelated-fixture'))).toBe(
    true,
  );
});
