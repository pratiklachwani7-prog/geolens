import { test, expect } from '@playwright/test';
import { lokoSchedule } from '../fixtures/loko';
test.use({ serviceWorkers: 'block' });
test('conflicting external canonical stations leave the existing map usable instead of crashing shared details', async ({
  page,
  context,
}) => {
  await page.clock.install({ time: new Date('2026-12-24T12:00:00Z') });
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === '127.0.0.1') return route.continue();
    if (url.hostname !== 'lokox.devh.in') return route.abort('blockedbyclient');
    const headers = {
      'access-control-allow-origin': '*',
      'access-control-allow-methods': 'GET, POST, OPTIONS',
      'access-control-allow-headers': 'content-type',
    };
    if (route.request().method() === 'OPTIONS')
      return route.fulfill({ status: 204, headers });
    if (url.pathname.endsWith('/search/train'))
      return route.fulfill({
        json: [
          { '00007': 'Contract fixture seven' },
          { '00008': 'Contract fixture eight' },
        ],
        headers,
      });
    const data = lokoSchedule(route.request().postDataJSON().train);
    if (data.train_number === '00008')
      data.stations[1].name = 'Conflicting canonical name';
    return route.fulfill({ json: data, headers });
  });
  await page.goto('/#trains');
  await page
    .getByLabel('Train name or number', { exact: true })
    .fill('Contract');
  await page
    .getByRole('button', { name: 'Find trains', exact: true })
    .click();
  await page
    .getByRole('button', {
      name: 'Load schedule Contract fixture seven 00007',
      exact: true,
    })
    .click();
  await page
    .getByRole('button', {
      name: 'Add journey 00007 stops 1–4',
      exact: true,
    })
    .click();
  await page
    .getByRole('button', { name: 'New search', exact: true })
    .click();
  await page.clock.runFor(1300);
  await page.getByRole('textbox', { name: 'Train name or number', exact: true }).fill('00008');
  await page.getByRole('button', { name: 'Find trains', exact: true }).click();
  await page
    .getByRole('button', {
      name: 'Load schedule Contract fixture eight 00008',
      exact: true,
    })
    .click();
  await expect(
    page.getByText('Conflicting canonical station records.', { exact: true }),
  ).toBeVisible();
  await expect(page.locator('.railway-marker')).toHaveCount(3);
  await expect(
    page.getByRole('textbox', {
      name: 'Train name or number',
      exact: true,
    }),
  ).toBeVisible();
});
