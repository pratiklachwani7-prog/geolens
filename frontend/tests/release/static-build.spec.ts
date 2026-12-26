import { openTask, openMapActions, sizeTaskSheet } from '../task-navigation';
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ context }) => {
  await context.route('**/*', (r) =>
    new URL(r.request().url()).hostname === '127.0.0.1'
      ? r.continue()
      : r.abort('blockedbyclient'),
  );
});
for (const prefix of ['/', '/GeoLens/']) {
  test(`static production ${prefix} serves headers, assets, local workflows and scoped PWA`, async ({
    page,
    request,
  }) => {
    test.info().annotations.push({
      type: 'browser-version',
      description: page.context().browser()!.version(),
    });
    const response = await request.get(prefix);
    expect(response.ok()).toBe(true);
    expect(response.headers()['x-content-type-options']).toBe('nosniff');
    expect(response.headers()['content-security-policy']).toContain(
      "frame-ancestors 'none'",
    );
    expect(response.headers()['cache-control']).toBe('no-cache');
    const config = await request.get(prefix + 'config.json');
    expect(config.headers()['cache-control']).toBe('no-store');
    const html = await response.text(),
      script = html.match(/<script type="module"[^>]+src="([^"]+)"/)![1];
    expect(script.startsWith(prefix + 'assets/')).toBe(true);
    const initialTheme = await request.get(prefix + 'theme-init.js');
    expect(initialTheme.ok()).toBe(true);
    expect(initialTheme.headers()['content-type']).toContain('javascript');
    expect(initialTheme.headers()['cache-control']).toBe('no-cache');
    const asset = await request.get(script);
    expect(asset.ok()).toBe(true);
    expect(asset.headers()['content-type']).toContain('javascript');
    expect(asset.headers()['cache-control']).toContain('immutable');
    const revalidated = await request.get(script, {
      headers: { 'if-none-match': asset.headers().etag },
    });
    expect(revalidated.status()).toBe(304);
    expect((await request.get(prefix + 'assets/missing.js')).status()).toBe(
      404,
    );
    await page.goto(prefix + '#map');
    await expect(
      page.getByRole('region', {
        name: 'Interactive geographical map',
        exact: true,
      }),
    ).toBeAttached();
    await page
      .getByRole('button', { name: 'Try five Indian cities', exact: true })
      .click();
    await expect(page.locator('.geolens-marker')).toHaveCount(5);
    const nav = page.getByRole('navigation', { name: 'Main navigation' });
    await nav.getByRole('link', { name: 'Layers', exact: true }).click();
    await openTask(page, 'Settings');
    await page.getByText('Map appearance', { exact: true }).click();
    await page
      .getByRole('combobox', { name: 'Basemap', exact: true })
      .selectOption('grid');
    await openTask(page, 'Layers');
    await page.getByRole('button', { name: 'Boundaries', exact: true }).click();
    await page.getByText(/Indian states & union territories/).click();
    await page.getByLabel('Gujarat', { exact: true }).check();
    await page
      .getByRole('button', { name: 'Fit selected regions', exact: true })
      .click();
    await expect(
      page.locator('.leaflet-region-outlines-pane canvas'),
    ).toBeVisible();
    await openTask(page, 'Search');
    await page
      .getByRole('button', { name: 'Coordinates', exact: true })
      .click();
    for (const [name, lat, lon] of [
      ['Shop A', '23.0225', '72.5715'],
      ['Shop B', '23.023', '72.572'],
      ['Shop C', '23.0235', '72.5715'],
    ]) {
      await page.getByLabel('Point name').fill(name);
      await page.getByLabel('Latitude', { exact: true }).fill(lat);
      await page.getByLabel('Longitude', { exact: true }).fill(lon);
      await page
        .getByRole('button', { name: 'Add point', exact: true })
        .click();
    }
    await openTask(page, 'Workspace');
    await expect(page.getByTestId('location-card')).toHaveCount(8);
    await openMapActions(page);
    await page.getByLabel('Ungrouped visualization mode').selectOption('shape');
    await expect(page.getByLabel('Ungrouped visualization mode')).toHaveValue(
      'shape',
    );
    await page.keyboard.press('Escape');
    await openTask(page, 'Measure');
    await page.getByRole('button', { name: 'Map tools', exact: true }).click();
    await page.getByText('Spatial tools', { exact: true }).click();
    await page
      .getByRole('combobox', { name: 'Radius center', exact: true })
      .selectOption('example:Ahmedabad');
    await page
      .getByRole('button', { name: 'Radius 1 km', exact: true })
      .click();
    await page.getByLabel('Show radius circle', { exact: true }).check();
    await expect(page.getByText('1 km radius', { exact: true })).toBeVisible();
    await openTask(page, 'Saved');
    await page
      .getByLabel('Workspace name', { exact: true })
      .fill('Release study');
    await page
      .getByRole('button', { name: 'Rename workspace', exact: true })
      .click();
    await page
      .getByRole('button', { name: 'Save current workspace', exact: true })
      .click();
    const download = page.waitForEvent('download');
    await page
      .getByRole('group', { name: 'Library section', exact: true })
      .getByRole('button', { name: 'Files', exact: true })
      .click();
    await page
      .getByRole('button', { name: 'Export workspace JSON', exact: true })
      .click();
    expect((await download).suggestedFilename()).toBe('geolens-workspace.json');
    await page.reload();
    await page
      .getByRole('group', { name: 'Library section', exact: true })
      .getByRole('button', { name: 'Maps', exact: true })
      .click();
    await expect(
      page.getByLabel('Workspace name', { exact: true }),
    ).toHaveValue('Release study');
    await page.setViewportSize({ width: 320, height: 720 });
    await openTask(page, 'Workspace');
    await sizeTaskSheet(page, 'Expand details sheet');
    await expect(page.locator('.sidebar')).toHaveAttribute(
      'data-sheet',
      'expanded',
    );
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });
}

test.use({ serviceWorkers: 'block' });
