import { test, expect } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';

test('render three design directions and the candidate responsive compositions', async ({
  context,
  page,
}) => {
  await context.route('**/*', (r) =>
    new URL(r.request().url()).hostname === '127.0.0.1'
      ? r.continue()
      : r.abort('blockedbyclient'),
  );
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/docs/design/redesign/prototype.html');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  await expect(page.locator('.row')).toHaveCount(7);
  const folder = '../docs/evidence/redesign/prototype';
  mkdirSync(folder, { recursive: true });
  const measurements: unknown[] = [];
  for (const direction of ['map', 'list', 'command']) {
    await page.getByLabel('Composition').selectOption(direction);
    await page
      .getByRole('button', { name: 'Fit visible layers', exact: true })
      .click();
    await page.screenshot({ path: `${folder}/${direction}-1440.png` });
    measurements.push(
      await page.evaluate(() => ({
        direction: document.body.dataset.layout,
        mapWidth: document.querySelector('.map-region')!.getBoundingClientRect()
          .width,
        inspectorWidth: document
          .querySelector('.inspector')!
          .getBoundingClientRect().width,
        viewport: innerWidth,
      })),
    );
  }
  await page.getByLabel('Composition').selectOption('map');
  for (const width of [390, 820, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.screenshot({ path: `${folder}/candidate-light-${width}.png` });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  await page.getByRole('button', { name: 'Dark study', exact: true }).click();
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.screenshot({ path: `${folder}/candidate-dark-${width}.png` });
  }
  writeFileSync(
    `${folder}/composition.json`,
    JSON.stringify(
      {
        method:
          'Actual local prototype render with labelled fixtures. Not production or owner acceptance.',
        measurements,
        errors,
      },
      null,
      2,
    ),
  );
  expect(errors).toEqual([]);
});
