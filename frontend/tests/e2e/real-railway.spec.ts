import { test, expect } from '@playwright/test';
import { lokoSchedule } from '../fixtures/loko';
test.use({ serviceWorkers: 'block' });

test.beforeEach(async ({ context, page }) => {
  await page.clock.install({ time: new Date('2026-12-24T12:00:00Z') });
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === '127.0.0.1') return route.continue();
    if (url.hostname !== 'lokox.devh.in') return route.abort('blockedbyclient');
    if (route.request().method() === 'OPTIONS')
      return route.fulfill({
        status: 204,
        headers: {
          'access-control-allow-origin': '*',
          'access-control-allow-methods': 'GET, POST, OPTIONS',
          'access-control-allow-headers': 'content-type',
        },
      });
    let body: unknown = [];
    if (url.pathname.endsWith('/search/train'))
      body = [
        { '00007': 'Contract fixture seven' },
        { '00008': 'Contract fixture eight' },
      ];
    if (url.pathname.endsWith('/train/schedule'))
      body = lokoSchedule(route.request().postDataJSON().train);
    if (url.pathname.endsWith('/search/station'))
      body =
        url.searchParams.get('q') === 'Alpha'
          ? [
              { code: 'AAA', name: 'Contract Alpha' },
              { code: 'AAB', name: 'Contract Alpha East' },
            ]
          : [{ code: 'CCC', name: 'Contract Gamma' }];
    if (url.pathname.endsWith('/search/route'))
      body = {
        ...route.request().postDataJSON(),
        count: 2,
        trains: [
          {
            number: '00007',
            name: 'Contract exact',
            from_stop: { stn_code: 'AAA' },
            to_stop: { stn_code: 'CCC' },
            runs_today: true,
          },
          {
            number: '00008',
            name: 'Contract nearby',
            from_stop: { stn_code: 'AAB' },
            to_stop: { stn_code: 'CCD' },
            runs_today: true,
          },
        ],
      };
    return route.fulfill({
      json: body,
      headers: { 'access-control-allow-origin': '*' },
    });
  });
});
test('normal railway search uses the real adapter with fixture wire responses, adds independent services and explicitly restores exact saved references', async ({
  page,
}) => {
  await page.goto('/#trains');
  await expect(
    page.getByRole('textbox', {
      name: 'Train name or number',
      exact: true,
    }),
  ).toBeVisible();
  await page
    .getByRole('textbox', { name: 'Train name or number', exact: true })
    .fill('Contract');
  await page.getByRole('button', { name: 'Find trains', exact: true }).click();
  await page
    .getByRole('button', {
      name: 'Preview journey Contract fixture seven 00007',
      exact: true,
    })
    .click();
  await page.getByRole('button', { name: /^Add journey 00007/ }).click();
  await expect(page.locator('.railway-marker')).toHaveCount(3);
  await page.getByRole('button', { name: 'New search', exact: true }).click();
  await page.clock.runFor(1300);
  await page
    .getByRole('textbox', { name: 'Train name or number', exact: true })
    .fill('00008');
  await page.getByRole('button', { name: 'Find trains', exact: true }).click();
  await page
    .getByRole('button', {
      name: 'Preview journey Contract fixture eight 00008',
      exact: true,
    })
    .click();
  await page.getByRole('button', { name: /^Add journey 00008/ }).click();
  await page.getByRole('link', { name: 'Layers', exact: true }).click();
  await expect(
    page.getByRole('checkbox', { name: /^Compare train Contract/ }),
  ).toHaveCount(2);
  await page
    .getByRole('checkbox', { name: /^Compare train Contract/ })
    .nth(0)
    .check();
  await page
    .getByRole('checkbox', { name: /^Compare train Contract/ })
    .nth(1)
    .check();
  await expect(page.getByText(/Common scheduled station IDs:/)).toContainText(
    'IR:AAA',
  );
  await page
    .getByRole('button', {
      name: /^Select railway layer Contract fixture 00007/,
    })
    .click();
  await page
    .getByLabel('Selected train color', { exact: true })
    .fill('#b84b33');
  await page.reload();
  expect(
    await page.evaluate(() => navigator.serviceWorker.controller),
  ).toBeNull();
  await expect(page.locator('.railway-marker')).toHaveCount(0);
  await page.getByRole('link', { name: 'Trains', exact: true }).click();
  await page
    .getByRole('button', { name: 'Load saved train 00007', exact: true })
    .click();
  await expect(page.locator('.railway-marker')).toHaveCount(3);
  await page.getByRole('button', { name: 'New search', exact: true }).click();
  await page.clock.runFor(1300);
  await page
    .getByRole('button', { name: 'Load saved train 00008', exact: true })
    .click();
  await expect(page.locator('.map-canvas')).toHaveCount(1);
  expect(
    await page.evaluate(() =>
      JSON.stringify(
        JSON.parse(localStorage.getItem('geolens.workspace.v1')!).railwayLayers,
      ),
    ),
  ).not.toContain('arrivalMinutes');
  await page.getByRole('link', { name: 'Layers', exact: true }).click();
  await expect(page.locator('.rail-layer-list > li')).toHaveCount(2);
  await expect(
    page.getByLabel('Train name or number', { exact: true }),
  ).toBeHidden();
  const firstVisibility = page
    .locator('.rail-layer-list > li')
    .first()
    .getByRole('checkbox')
    .first();
  await firstVisibility.uncheck();
  await expect
    .poll(() =>
      page.evaluate(() =>
        JSON.parse(
          localStorage.getItem('geolens.workspace.v1')!,
        ).railwayLayers.map((layer: { visible: boolean }) => layer.visible),
      ),
    )
    .toEqual([false, true]);
  await firstVisibility.check();
});

test('canonical dated station-pair search labels nearby alternatives and preserves the selected ordered range/date', async ({
  page,
}) => {
  await page.goto('/#trains');
  await page
    .getByRole('button', { name: 'Between stations', exact: true })
    .click();
  await page.getByRole('combobox', { name: 'From', exact: true }).fill('Alpha');
  await page.clock.runFor(1300);
  await page
    .getByRole('option', { name: 'Contract Alpha AAA', exact: true })
    .click();
  await page.getByRole('combobox', { name: 'To', exact: true }).fill('Gamma');
  await page.clock.runFor(1300);
  await page
    .getByRole('option', { name: 'Contract Gamma CCC', exact: true })
    .click();
  await page.getByLabel('Journey date', { exact: true }).fill('2026-12-22');
  await page.clock.runFor(1300);
  await page.getByRole('button', { name: 'Find trains', exact: true }).click();
  await expect(page.getByText(/Nearby-station alternative: AAB/)).toBeVisible();
  await page.clock.runFor(1300);
  await page
    .getByRole('button', {
      name: 'Preview journey Contract exact 00007',
      exact: true,
    })
    .click();
  await page
    .getByRole('button', {
      name: 'Add journey 00007 stops 1–4',
      exact: true,
    })
    .click();
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem('geolens.workspace.v1')!)
          .railwayLayers[0].journeyDate,
    ),
  ).toBe('2026-12-22');
});

test('real provider errors never load or substitute synthetic services', async ({
  page,
}) => {
  let demos = 0;
  page.on('request', (r) => {
    if (r.url().includes('railway-synthetic.json')) demos++;
  });
  await page.route('https://lokox.devh.in/api/v1/search/train**', (r) =>
    r.fulfill({
      status: 503,
      body: 'unavailable',
      headers: { 'access-control-allow-origin': '*' },
    }),
  );
  await page.goto('/#trains');
  await page.getByLabel('Train name or number', { exact: true }).fill('12951');
  await page.getByRole('button', { name: 'Find trains', exact: true }).click();
  await expect(page.getByText(/HTTP503/)).toBeVisible();
  await expect(page.locator('.railway-marker')).toHaveCount(0);
  expect(demos).toBe(0);
});

// A phone opening the app over plain http gets neither of these from the browser.
test('places, groups, saved maps and trains work without a secure origin', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(crypto, 'randomUUID', { value: undefined });
    Object.defineProperty(crypto, 'subtle', { value: undefined });
  });
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('button', { name: 'Try five Indian cities' }).click();
  await expect(page.locator('.place-focus')).toHaveCount(5);
  await page
    .getByRole('button', { name: 'Select locations for grouping', exact: true })
    .click();
  for (const place of ['Ahmedabad', 'Surat'])
    await page
      .getByRole('checkbox', {
        name: `Select ${place} for grouping`,
        exact: true,
      })
      .check();
  await page.getByRole('button', { name: 'Create group', exact: true }).click();
  await page.getByLabel('Selected group name', { exact: true }).fill('Gujarat');
  await page
    .getByRole('button', { name: 'Create group with 2 places', exact: true })
    .click();
  await expect(
    page.getByText('Gujarat').filter({ visible: true }).first(),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Trains', exact: true }).click();
  await page
    .getByRole('textbox', { name: 'Train name or number', exact: true })
    .fill('Contract');
  await page.getByRole('button', { name: 'Find trains', exact: true }).click();
  await page
    .getByRole('button', {
      name: 'Preview journey Contract fixture seven 00007',
      exact: true,
    })
    .click();
  await page.getByRole('button', { name: /^Add journey 00007/ }).click();
  await expect(page.locator('.railway-marker')).toHaveCount(3);
  await page.getByRole('button', { name: 'Save map', exact: true }).click();
  await page.reload();
  await expect(page.locator('.workspace-identity')).toContainText('5 places');
  expect(errors).toEqual([]);
});
