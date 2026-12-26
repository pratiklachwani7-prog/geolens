import { test, expect } from '@playwright/test';
import { writeFileSync } from 'node:fs';
import { initialWorkspace } from '../../src/domain/workspace';
import { openMapActions } from '../task-navigation';

type Metrics = {
  cls: number;
  supported: boolean;
  feedback: { target: string; ms: number }[];
  shifts: { value: number; nodes: string[] }[];
};
declare global {
  interface Window {
    geolensMetrics?: Metrics;
  }
}
test.use({ serviceWorkers: 'block' });
test('record local layout stability and browser-frame feedback without provider latency', async ({
  context,
  page,
  browserName,
}) => {
  test.skip(
    browserName !== 'chromium',
    'Layout-shift observer probe is Chromium scoped; other engines have separate interaction and visual coverage.',
  );
  await context.route('**/*', (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1'
      ? route.continue()
      : route.abort('blockedbyclient'),
  );
  const w = initialWorkspace();
  w.settings.theme = 'grid';
  await page.addInitScript((w) => {
    localStorage.setItem('geolens.workspace.v1', JSON.stringify(w));
    const metrics: Metrics = {
      cls: 0,
      supported:
        PerformanceObserver.supportedEntryTypes.includes('layout-shift'),
      feedback: [],
      shifts: [],
    };
    Object.defineProperty(window, 'geolensMetrics', { value: metrics });
    if (metrics.supported)
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as (PerformanceEntry & {
          value: number;
          hadRecentInput: boolean;
        })[])
          if (!entry.hadRecentInput) {
            metrics.cls += entry.value;
            const sources =
              (entry as PerformanceEntry & { sources?: { node?: Node }[] })
                .sources ?? [];
            metrics.shifts.push({
              value: entry.value,
              nodes: sources.map(({ node }) =>
                node instanceof Element
                  ? node.tagName + '.' + node.classList.value
                  : 'unavailable',
              ),
            });
          }
      }).observe({ type: 'layout-shift', buffered: true });
    document.addEventListener(
      'click',
      (event) => {
        const target =
          event.target instanceof Element
            ? event.target.closest('nav a, .map-menu summary')
            : null;
        if (!target) return;
        const start = performance.now();
        requestAnimationFrame(() =>
          requestAnimationFrame(() =>
            metrics.feedback.push({
              target: target.textContent?.trim() ?? '',
              ms: performance.now() - start,
            }),
          ),
        );
      },
      true,
    );
  }, w);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  for (const task of ['Layers', 'Maps', 'Places'])
    await page.getByRole('link', { name: task, exact: true }).click();
  await openMapActions(page);
  await expect(
    page.getByRole('button', { name: 'India view', exact: true }),
  ).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => window.geolensMetrics!.feedback.length))
    .toBe(4);
  const metrics = await page.evaluate(() => window.geolensMetrics!);
  expect(metrics.supported).toBe(true);
  expect(metrics.cls).toBeLessThan(0.1);
  writeFileSync(
    '../docs/evidence/v211/regression/rendering-performance.json',
    JSON.stringify(
      {
        ...metrics,
        browser: context.browser()!.version(),
        viewport: { width: 1440, height: 900 },
        note: 'One local fixture probe; click-to-second-animation-frame includes browser scheduling, not field INP or provider latency. CLS excludes recent-input shifts. Not physical-device certification.',
      },
      null,
      2,
    ),
  );
});
