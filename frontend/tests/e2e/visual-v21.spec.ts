import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { initialWorkspace } from '../../src/domain/workspace';

test('responsive visual matrix exercises every destination with local fixtures', async ({
  page,
  browserName,
}) => {
  test.setTimeout(180000);
  await page.route('https://tile.openstreetmap.org/**', (r) => r.abort());
  await page.route('https://photon.komoot.io/**', (r) => r.abort());
  const w = initialWorkspace();
  w.settings.theme = 'grid';
  w.settings.mode = 'hull';
  const points: [string, number, number][] = [
    ['Ahmedabad', 23.0225, 72.5714],
    ['Vadodara', 22.3072, 73.1812],
    ['Surat', 21.1702, 72.8311],
    ['Rajkot', 22.3039, 70.8022],
    ['Mumbai', 19.076, 72.8777],
  ];
  w.places = points.map(([name, lat, lon], i) => ({
    id: `example:${name}`,
    name,
    lat,
    lon,
    kind: 'city',
    admin: 'India · illustrative city center',
    countryCode: 'IN',
    custom: false,
    sequence: i,
  }));
  await page.addInitScript(
    (w) => localStorage.setItem('geolens.workspace.v1', JSON.stringify(w)),
    w,
  );
  const widths = [
      320, 360, 375, 390, 414, 430, 600, 768, 820, 1024, 1280, 1366, 1440, 1920,
    ],
    detailed = [320, 390, 430, 768, 1024, 1280, 1440, 1920];
  mkdirSync('../docs/evidence/v21', { recursive: true });
  const results = [];
  for (const width of widths) {
    await page.setViewportSize({ width, height: width < 760 ? 844 : 1000 });
    await page.goto('/#map');
    await page.getByRole('button', { name: 'Fit places', exact: true }).click();
    await page.evaluate(() => document.fonts.ready);
    if (width < 760)
      await page
        .getByRole('button', { name: 'Minimize details sheet', exact: true })
        .click();
    for (const destination of ['home', 'map', 'new', 'layers', 'saved']) {
      await page
        .getByRole('navigation', { name: 'Main navigation' })
        .getByRole('link', {
          name: (
            {
              home: 'Home',
              map: 'Maps',
              new: 'New pin',
              layers: 'Layers',
              saved: 'Saved',
            } as Record<string, string>
          )[destination],
          exact: true,
        })
        .click();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${width}/${destination} overflow`,
      ).toBe(true);
      if (destination === 'map' && width < 760)
        await expect(page.locator('.sidebar')).toBeVisible();
      else await expect(page.locator('.sidebar-content')).toBeVisible();
      if (detailed.includes(width))
        await page.screenshot({
          path: `../docs/evidence/v21/${browserName}-${width}-${destination}-light.png`,
        });
    }
    results.push({
      width,
      height: width < 760 ? 844 : 1000,
      destinations: 5,
      horizontalOverflow: false,
    });
  }
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: width < 760 ? 844 : 1000 });
    await page.goto('/#layers');
    await page.getByLabel('App theme').selectOption('dark');
    for (const destination of ['Home', 'Maps', 'New pin', 'Layers', 'Saved']) {
      await page
        .getByRole('navigation', { name: 'Main navigation' })
        .getByRole('link', { name: destination, exact: true })
        .click();
      const violations = (
        await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze()
      ).violations;
      expect(violations, `${width}/${destination}/dark`).toEqual([]);
      await page.screenshot({
        path: `../docs/evidence/v21/${browserName}-${width}-${destination.toLowerCase().replace(' ', '-')}-dark.png`,
      });
    }
  }
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto('/#new');
  await page.getByRole('button', { name: 'Coordinates', exact: true }).click();
  await page.getByLabel('Point name').fill('Landscape pin');
  await page.getByLabel('Latitude').fill('20');
  await page.getByLabel('Longitude').fill('73');
  await page.getByRole('button', { name: 'Add point', exact: true }).click();
  await expect(page.getByTestId('location-card')).toHaveCount(6);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: `../docs/evidence/v21/${browserName}-landscape.png`,
  });
  writeFileSync(
    `../docs/evidence/v21/${browserName}-matrix.json`,
    JSON.stringify(
      {
        method:
          'Generated actual app captures; local grid and deterministic city fixtures; no public tiles or geocoding; desktop emulation, not physical devices.',
        results,
        darkAxeWidths: [390, 768, 1440],
        landscape: { width: 844, height: 390, coordinateEntry: true },
      },
      null,
      2,
    ),
  );
});
