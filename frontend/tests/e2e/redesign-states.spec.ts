import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { initialWorkspace } from '../../src/domain/workspace';
import { openTask } from '../task-navigation';

test.use({ serviceWorkers: 'block' });
test('capture empty, loading, cancelled, no-result and error states in both themes', async ({
  context,
  page,
}) => {
  let release = () => {};
  let gate = Promise.resolve();
  await page.clock.install();
  await context.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === '127.0.0.1') return route.continue();
    if (url.hostname !== 'photon.komoot.io')
      return route.abort('blockedbyclient');
    const query = url.searchParams.get('q') ?? '';
    if (query.startsWith('Delayed')) await gate;
    return route.fulfill(
      query.startsWith('Failure')
        ? { status: 503, body: 'Fixture outage' }
        : { json: { type: 'FeatureCollection', features: [] } },
    );
  });
  const w = initialWorkspace();
  w.settings.theme = 'grid';
  await page.addInitScript(
    (w) => localStorage.setItem('geolens.workspace.v1', JSON.stringify(w)),
    w,
  );
  const folder = `../docs/evidence/v211/regression/redesign/states/${test.info().project.name || 'chromium'}`;
  mkdirSync(folder, { recursive: true });
  async function capture(state: string, theme: string) {
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.screenshot({
        path: `${folder}/${state}-${theme}-${width}.png`,
      });
    }
  }
  await page.goto('/#map');
  for (const theme of ['light', 'dark']) {
    await openTask(page, 'Settings');
    await page.getByLabel('App theme', { exact: true }).selectOption(theme);
    await openTask(page, 'Workspace');
    await capture('empty', theme);
    await openTask(page, 'Search');
    await page
      .getByRole('group', { name: 'Add locations', exact: true })
      .getByRole('button', { name: 'Search', exact: true })
      .click();
    const input = page.getByLabel('Search for a place', { exact: true });
    const submit = page
      .locator('.search-panel form')
      .getByRole('button', { name: 'Search', exact: true });
    await input.fill(`No results ${theme}`);
    await page.clock.fastForward(1300);
    await submit.click();
    await expect(page.locator('.search-status')).toContainText(
      'No results found',
    );
    await capture('no-results', theme);
    await input.fill(`Failure ${theme}`);
    await page.clock.fastForward(1300);
    await submit.click();
    await expect(page.locator('.search-status')).toContainText(
      /unavailable|failed|503|service|try/i,
    );
    await capture('provider-error', theme);
    gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    await input.fill(`Delayed ${theme}`);
    await page.clock.fastForward(1300);
    await submit.click();
    await expect(
      page.getByRole('button', { name: 'Cancel search', exact: true }),
    ).toBeVisible();
    await capture('loading', theme);
    await page
      .getByRole('button', { name: 'Cancel search', exact: true })
      .click();
    release();
    await expect(page.locator('.search-status')).toContainText(/cancelled/i);
    await capture('cancelled', theme);
    await page
      .getByRole('button', { name: 'Coordinates', exact: true })
      .click();
    await page.getByLabel('Point name').fill('Invalid fixture');
    await page.getByLabel('Latitude', { exact: true }).fill('91');
    await page.getByLabel('Longitude', { exact: true }).fill('72');
    await page.getByRole('button', { name: 'Add point', exact: true }).click();
    await expect(page.locator('.form-error')).toContainText(
      'Enter decimal latitude',
    );
    await capture('coordinate-error', theme);
  }
});
