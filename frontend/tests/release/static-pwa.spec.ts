import { test, expect } from '@playwright/test';
import { initialWorkspace } from '../../src/domain/workspace';
import { openTask } from '../task-navigation';

// Actual worker lifecycle is isolated from provider-fixture files, which block SWs.
for (const prefix of ['/', '/GeoLens/']) {
  test(`static shell ${prefix} keeps exact worker scope and local data offline`, async ({
    context,
    page,
    browserName,
  }) => {
    test.skip(
      browserName !== 'chromium',
      'Worker lifecycle is exercised in Chromium and installed Chrome/Edge; other engines retain static workflow coverage.',
    );
    await context.route('**/*', (route) =>
      new URL(route.request().url()).hostname === '127.0.0.1'
        ? route.continue()
        : route.abort('blockedbyclient'),
    );
    const w = initialWorkspace();
    w.settings.theme = 'grid';
    w.settings.mode = 'hull';
    await page.addInitScript((w) => {
      if (!localStorage.getItem('geolens.workspace.v1'))
        localStorage.setItem('geolens.workspace.v1', JSON.stringify(w));
    }, w);
    await page.goto(prefix + '#map');
    await expect(page.locator('.map-canvas')).toHaveCount(1);
    await openTask(page, 'Saved');
    await page
      .getByLabel('Workspace name', { exact: true })
      .fill('Offline redesign fixture');
    await page
      .getByRole('button', { name: 'Rename workspace', exact: true })
      .click();
    const scope = await page.evaluate(
      async () => new URL((await navigator.serviceWorker.ready).scope).pathname,
    );
    expect(scope).toBe(prefix);
    await page.reload();
    await page.evaluate(() => document.fonts.ready);
    await context.setOffline(true);
    await page.reload();
    await expect(page.locator('.map-canvas')).toHaveCount(1);
    await expect(
      page.getByLabel('Workspace name', { exact: true }),
    ).toHaveValue('Offline redesign fixture');
    expect(
      await page.evaluate(
        () =>
          JSON.parse(localStorage.getItem('geolens.workspace.v1')!).settings
            .mode,
      ),
    ).toBe(w.settings.mode);
    await context.setOffline(false);
  });
}
