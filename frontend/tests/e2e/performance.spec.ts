import { test, expect } from '@playwright/test';
import { writeFileSync } from 'node:fs';
import { initialWorkspace } from '../../src/domain/workspace';
import { openTask, openMapActions } from '../task-navigation';

test('measures 1000 real markers and prevents quadratic connections beyond the budget', async ({
  page,
}) => {
  await page.route('https://tile.openstreetmap.org/**', (r) => r.abort());
  await page.route('https://photon.komoot.io/**', (r) => r.abort());
  const workspace = initialWorkspace();
  workspace.settings.theme = 'grid';
  workspace.places = Array.from({ length: 1000 }, (_, i) => ({
    id: `perf:${i}`,
    name: `Synthetic ${i}`,
    lat: 19 + (i % 40) * 0.1,
    lon: 70 + Math.floor(i / 40) * 0.1,
    kind: 'custom point',
    admin: 'Synthetic performance fixture',
    countryCode: '',
    custom: true,
    sequence: i,
  }));
  await page.addInitScript(
    (w) => localStorage.setItem('geolens.workspace.v1', JSON.stringify(w)),
    workspace,
  );
  const start = performance.now();
  await page.goto('/');
  await expect(page.locator('.geolens-marker')).toHaveCount(1000);
  const markersMs = performance.now() - start;
  await openTask(page, 'Workspace');
  await openMapActions(page);
  await page
    .getByLabel('Places outside groups: how they are joined')
    .selectOption('all');
  await expect(
    page
      .locator('.boundary-notice')
      .filter({ hasText: /Joining every pair works with up to 50 places/ }),
  ).toBeVisible();
  const hullStart = performance.now();
  await page
    .getByLabel('Places outside groups: how they are joined')
    .selectOption('hull');
  await expect(
    page.getByLabel('Places outside groups: how they are joined'),
  ).toHaveValue('hull');
  await expect(page.locator('.geolens-marker')).toHaveCount(1000);
  const hullUpdateMs = performance.now() - hullStart;
  writeFileSync(
    '../docs/evidence/v211/regression/browser-performance.json',
    JSON.stringify(
      {
        environment: process.platform,
        browser: await page.context().browser()!.version(),
        points: 1000,
        labels: true,
        markersMs,
        hullUpdateMs,
        note: 'One local fixture run; timings include UI/DOM/test overhead, not a browser-independent guarantee. External tiles/search blocked.',
      },
      null,
      2,
    ),
  );
});

test.use({ serviceWorkers: 'block' });
