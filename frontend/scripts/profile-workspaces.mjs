import { spawn } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';
import { cpus, freemem } from 'node:os';
import { chromium } from '@playwright/test';
import { initialWorkspace } from '../src/domain/workspace.ts';

const phase = process.argv[2] ?? 'v21-current';
const mobile = process.argv[3] === 'mobile';
const viewport = mobile
  ? { width: 390, height: 844 }
  : { width: 1440, height: 1000 };
if (!/^[a-z0-9-]+$/.test(phase)) throw new Error('Safe phase label required');
const outputPath = `../docs/evidence/v2-performance-${phase}.json`;
if (existsSync(outputPath))
  throw new Error(
    `Evidence already exists at ${outputPath}; choose a new phase label to preserve prior runs.`,
  );
const port = 4175,
  url = `http://127.0.0.1:${port}`;
const server = spawn(
  process.execPath,
  [
    'node_modules/vite/bin/vite.js',
    'preview',
    '--host',
    '127.0.0.1',
    '--port',
    String(port),
    '--strictPort',
  ],
  { stdio: 'ignore' },
);
let browser;
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const paint = (page) =>
  page.evaluate(
    () =>
      new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
  );
const navigate = (page, name) =>
  page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name, exact: true })
    .click();
const result = {
  viewport,
  phase,
  node: process.version,
  cpu: cpus()[0].model,
  freeMemoryMB: Math.round(freemem() / 1048576),
  method:
    'Single production Chromium worker; local grid/country data; external tile/search requests blocked. V2.1 Maps destination at restoration; navigation to Layers and back is outside individual action timings. Wall timings include automation/DOM/UI/paint overhead. One run/scenario; no universal speed guarantee. Existing phase records are never replaced.',
  scenarios: [],
};
try {
  let live = false;
  for (let i = 0; i < 100; i++) {
    try {
      live = (await fetch(url)).ok;
    } catch {
      /* Preview startup is polled until its bounded deadline. */
    }
    if (live) break;
    await pause(100);
  }
  if (!live) throw new Error('Profiling preview failed to start');
  browser = await chromium.launch();
  result.browser = browser.version();
  for (const count of mobile
    ? [100, 250, 1000]
    : [10, 25, 50, 100, 250, 500, 1000])
    for (const labels of [false, true]) {
      const context = await browser.newContext({
          viewport,
        }),
        page = await context.newPage();
      await page.route('https://tile.openstreetmap.org/**', (r) => r.abort());
      await page.route('https://photon.komoot.io/**', (r) => r.abort());
      await page.addInitScript(() => {
        window.__longTasks = [];
        try {
          new PerformanceObserver((list) =>
            window.__longTasks.push(
              ...list.getEntries().map((e) => e.duration),
            ),
          ).observe({ type: 'longtask', buffered: true });
        } catch {
          /* Unsupported long-task observation is an optional metric. */
        }
      });
      const w = initialWorkspace();
      w.settings.theme = 'grid';
      w.settings.labels = labels;
      w.places = Array.from({ length: count }, (_, i) => ({
        id: `profile:${i}`,
        name: `Synthetic ${i}`,
        lat: 19 + (i % 40) * 0.08,
        lon: 70 + Math.floor(i / 40) * 0.08,
        kind: 'custom point',
        admin: 'Deterministic profiling fixture',
        countryCode: '',
        custom: true,
        sequence: i,
      }));
      await context.addInitScript(
        (value) =>
          localStorage.setItem('geolens.workspace.v1', JSON.stringify(value)),
        w,
      );
      const row = { count, labels, timings: {} };
      let start = performance.now();
      await page.goto(`${url}/#map`);
      await page.locator('.geolens-marker').last().waitFor();
      await paint(page);
      row.timings.restoreAndMarkersMs = performance.now() - start;
      const timed = async (name, action) => {
        const t = performance.now();
        await action();
        await paint(page);
        row.timings[name] = performance.now() - t;
      };
      for (const [name, label] of [
        ['pathMs', 'Connected path'],
        ['shapeMs', 'Closed shape'],
        ['hullMs', 'Convex hull'],
        ['allPairsMs', 'All-to-all'],
      ])
        await timed(name, () =>
          page.getByRole('button', { name: label, exact: true }).click(),
        );
      await timed('selectMs', () =>
        page.locator('.place-select').first().click(),
      );
      await timed('reorderMs', () =>
        page
          .getByRole('button', { name: 'Move Synthetic 0 down', exact: true })
          .click(),
      );
      await timed('panMs', async () => {
        await page
          .getByRole('region', {
            name: 'Interactive geographical map',
            exact: true,
          })
          .focus();
        await page.keyboard.press('ArrowRight');
      });
      await timed('zoomMs', () =>
        page.getByRole('button', { name: 'Zoom in', exact: true }).click(),
      );
      await navigate(page, 'Layers');
      await page.getByText('Map appearance', { exact: true }).click();
      await timed('labelToggleMs', () =>
        page.getByLabel('Show place labels').setChecked(!labels),
      );
      await timed('boundaryToggleMs', () =>
        page.getByLabel('Show country boundaries').uncheck(),
      );
      await navigate(page, 'Maps');
      await timed('removeMs', () =>
        page
          .getByRole('button', { name: 'Remove Synthetic 0', exact: true })
          .click(),
      );
      row.connections = count <= 50 ? (count * (count - 1)) / 2 : 0;
      row.guardedAllPairs = count > 50;
      Object.assign(
        row,
        await page.evaluate(() => ({
          domElements: document.querySelectorAll('*').length,
          markers: document.querySelectorAll('.geolens-marker').length,
          longTaskCount: window.__longTasks.length,
          longTaskTotalMs: window.__longTasks.reduce((a, b) => a + b, 0),
          maxLongTaskMs: Math.max(0, ...window.__longTasks),
          heapBytes: performance.memory?.usedJSHeapSize ?? null,
        })),
      );
      result.scenarios.push(row);
      writeFileSync(outputPath, JSON.stringify(result, null, 2) + '\n');
      console.log(
        JSON.stringify({
          count,
          labels,
          restoreMs: Math.round(row.timings.restoreAndMarkersMs),
          selectMs: Math.round(row.timings.selectMs),
          hullMs: Math.round(row.timings.hullMs),
          longTaskCount: row.longTaskCount,
        }),
      );
      await context.close();
    }
} finally {
  await browser?.close();
  server.kill();
}
