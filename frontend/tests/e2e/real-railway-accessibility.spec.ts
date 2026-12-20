import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { lokoSchedule } from '../fixtures/loko';
test.use({ serviceWorkers: 'block' });
for (const width of [320, 768, 1440])
  test(`real railway controls remain accessible at${width}px`, async ({
    page,
    context,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await context.route('**/*', (route) => {
      const url = new URL(route.request().url());
      if (url.hostname === '127.0.0.1') return route.continue();
      if (url.hostname !== 'lokox.devh.in')
        return route.abort('blockedbyclient');
      const headers = {
        'access-control-allow-origin': '*',
        'access-control-allow-methods': 'GET, POST, OPTIONS',
        'access-control-allow-headers': 'content-type',
      };
      if (route.request().method() === 'OPTIONS')
        return route.fulfill({ status: 204, headers });
      return route.fulfill({
        json: url.pathname.endsWith('/search/train')
          ? [{ '00007': 'Contract fixture seven' }]
          : lokoSchedule(),
        headers,
      });
    });
    await page.addInitScript(() =>
      localStorage.setItem(
        'geolens.preferences.v1',
        JSON.stringify({ theme: 'dark', units: 'km' }),
      ),
    );
    await page.goto('/#new');
    await page
      .getByRole('combobox', { name: 'Search for', exact: true })
      .selectOption('trains');
    await page
      .getByLabel('Real train number or name', { exact: true })
      .fill('00007');
    await page
      .getByRole('button', { name: 'Search real trains', exact: true })
      .click();
    await page
      .getByRole('button', {
        name: 'Load schedule Contract fixture seven 00007',
        exact: true,
      })
      .click();
    await page
      .getByRole('button', {
        name: 'Add real journey 00007 stops 1–4',
        exact: true,
      })
      .click();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    ).toBe(true);
    expect(
      (
        await new AxeBuilder({ page })
          .include('[aria-label="Railway explorer"]')
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze()
      ).violations,
    ).toEqual([]);
  });
