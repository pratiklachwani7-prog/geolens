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
    browserName,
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
      script = html.match(/<script[^>]+src="([^"]+)"/)![1];
    expect(script.startsWith(prefix + 'assets/')).toBe(true);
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
    await page.getByText('Map appearance', { exact: true }).click();
    await page
      .getByRole('combobox', { name: 'Basemap', exact: true })
      .selectOption('grid');
    await page.getByText(/Indian states & union territories/).click();
    await page.getByLabel('Gujarat', { exact: true }).check();
    await page
      .getByRole('button', { name: 'Fit selected regions', exact: true })
      .click();
    await expect(
      page.locator('.leaflet-region-outlines-pane canvas'),
    ).toBeVisible();
    await nav.getByRole('link', { name: 'New pin', exact: true }).click();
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
    await expect(page.getByTestId('location-card')).toHaveCount(8);
    await nav.getByRole('link', { name: 'Maps', exact: true }).click();
    await page
      .getByRole('button', { name: 'Closed shape', exact: true })
      .click();
    await expect(
      page.getByRole('button', { name: 'Closed shape', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true');
    await page.getByText('Spatial tools', { exact: true }).click();
    await page
      .getByRole('combobox', { name: 'Radius center', exact: true })
      .selectOption('example:Ahmedabad');
    await page
      .getByRole('button', { name: 'Radius 1 km', exact: true })
      .click();
    await page.getByLabel('Show radius circle', { exact: true }).check();
    await expect(page.getByText('1 km radius', { exact: true })).toBeVisible();
    await nav.getByRole('link', { name: 'Saved', exact: true }).click();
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
      .getByRole('button', { name: 'Export workspace JSON', exact: true })
      .click();
    expect((await download).suggestedFilename()).toBe('geolens-workspace.json');
    await page.reload();
    await expect(
      page.getByLabel('Workspace name', { exact: true }),
    ).toHaveValue('Release study');
    if (browserName === 'chromium') {
      const scope = await page.evaluate(async () => {
        const registration = await navigator.serviceWorker.ready;
        return new URL(registration.scope).pathname;
      });
      expect(scope).toBe(prefix);
      await page.reload();
      await page.evaluate(() => document.fonts.ready);
      await page.context().setOffline(true);
      await page.reload();
      await expect(
        page.getByLabel('Workspace name', { exact: true }),
      ).toHaveValue('Release study');
      await page.context().setOffline(false);
    }
    await page.setViewportSize({ width: 320, height: 720 });
    await nav.getByRole('link', { name: 'Maps', exact: true }).click();
    await page
      .getByRole('button', { name: 'Expand details sheet', exact: true })
      .click();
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
