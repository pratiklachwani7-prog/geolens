import { test, expect } from '@playwright/test';

test('continuous resizing, larger text and sheet keyboard controls keep primary actions reachable', async ({
  page,
}) => {
  await page.route('https://tile.openstreetmap.org/**', (r) => r.abort());
  await page.route('https://photon.komoot.io/**', (r) => r.abort());
  await page.goto('/#map');
  await expect(
    page.getByRole('region', {
      name: 'Interactive geographical map',
      exact: true,
    }),
  ).toBeAttached();
  for (const width of [320, 390, 600, 759, 760, 820, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 840 });
    await expect(
      page.getByRole('navigation', { name: 'Main navigation' }),
    ).toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(() => {
          const canvas = document
            .querySelector('.map-canvas')!
            .getBoundingClientRect();
          return canvas.width >= 200 && canvas.height >= 200;
        }),
      )
      .toBe(true);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  await page.setViewportSize({ width: 390, height: 700 });
  const handle = page.getByRole('button', {
    name: 'Cycle details sheet size',
    exact: true,
  });
  await handle.focus();
  await page.keyboard.press('ArrowUp');
  await expect(page.locator('.sidebar')).toHaveAttribute(
    'data-sheet',
    'expanded',
  );
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('.sidebar')).toHaveAttribute('data-sheet', 'peek');
  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'New pin', exact: true })
    .click();
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'));
  await page.getByRole('button', { name: 'Coordinates', exact: true }).click();
  await page.getByLabel('Point name').fill('Large text point');
  await page.getByLabel('Latitude', { exact: true }).fill('20');
  await page.getByLabel('Longitude', { exact: true }).fill('73');
  await page.getByRole('button', { name: 'Add point', exact: true }).click();
  await expect(page.getByTestId('location-card')).toContainText(
    'Large text point',
  );
  const overflow = await page.evaluate(() =>
    Array.from(document.querySelectorAll('body *'))
      .filter((e) => {
        const r = e.getBoundingClientRect();
        return r.width && r.right > innerWidth + 1;
      })
      .slice(0, 15)
      .map((e) => ({
        tag: e.tagName,
        classes: e.className,
        text: e.textContent?.slice(0, 50),
        right: e.getBoundingClientRect().right,
      })),
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    JSON.stringify(overflow),
  ).toBe(true);
});
