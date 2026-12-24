import { test, expect } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

test('render and exercise three alternative fixture concepts', async ({
  page,
}) => {
  const output = path.resolve('../docs/evidence/v29/concepts');
  mkdirSync(output, { recursive: true });
  const errors: string[] = [];
  const observations: object[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    return ['127.0.0.1', 'localhost'].includes(url.hostname)
      ? route.continue()
      : route.abort('blockedbyclient');
  });
  for (const concept of ['rail', 'board', 'dock']) {
    for (const width of [390, 820, 1440]) {
      await page.setViewportSize({ width, height: width === 820 ? 1180 : 900 });
      await page.goto(
        `/docs/design/v29/concepts.html?concept=${concept}&view=preview`,
      );
      await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
      await page.evaluate(() => document.fonts.ready);
      const add = page.getByRole('button', { name: 'Add to map', exact: true });
      await expect(add).toBeInViewport();
      observations.push(
        await page.evaluate(
          ({ concept, width }) => ({
            concept,
            width,
            map: document
              .querySelector('#map')!
              .getBoundingClientRect()
              .toJSON(),
            pane: document
              .querySelector('.inspector')!
              .getBoundingClientRect()
              .toJSON(),
            overflow: document.documentElement.scrollWidth > innerWidth,
          }),
          { concept, width },
        ),
      );
      await page.screenshot({
        path: path.join(output, `${concept}-${width}-preview.png`),
      });
      await add.click();
      await expect(
        page.getByRole('button', { name: 'Added to map', exact: true }),
      ).toBeDisabled();
      await page
        .getByRole('button', { name: 'Manage layers', exact: true })
        .click();
      await expect(page.locator('.layer-row')).toHaveCount(5);
      await page.screenshot({
        path: path.join(output, `${concept}-${width}-layers.png`),
      });
      if (width === 1440) {
        const separator = page.locator('#pane-resize');
        const before = await page.locator('.inspector').boundingBox();
        await separator.focus();
        await page.keyboard.press('ArrowRight');
        const after = await page.locator('.inspector').boundingBox();
        expect(after!.width).toBeGreaterThan(before!.width);
      } else {
        await page
          .getByRole('button', { name: 'Compact', exact: true })
          .click();
        await expect(page.locator('body')).toHaveClass(/peek/);
        await page.getByRole('button', { name: 'Expand', exact: true }).click();
        await expect(page.locator('body')).toHaveClass(/expanded/);
      }
    }
  }
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(
      '/docs/design/v29/concepts.html?concept=rail&view=preview&theme=dark',
    );
    await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
    await page.screenshot({
      path: path.join(output, `rail-${width}-dark-preview.png`),
    });
    if (width === 1440) {
      const divider = await page.locator('#pane-resize').boundingBox();
      await page.mouse.move(divider!.x + 12, divider!.y + 100);
      await page.mouse.down();
      await page.mouse.move(divider!.x + 100, divider!.y + 100, { steps: 8 });
      await page.mouse.up();
      await expect
        .poll(
          async () => (await page.locator('.inspector').boundingBox())!.width,
        )
        .toBeGreaterThan(430);
    } else {
      const handle = await page.locator('#sheet-grab .grip').boundingBox();
      await page.mouse.move(handle!.x + 50, handle!.y + 15);
      await page.mouse.down();
      await page.mouse.move(handle!.x + 50, handle!.y - 200, { steps: 8 });
      await page.mouse.up();
      await expect(page.locator('body')).toHaveClass(/expanded/);
    }
    await page.goto('/docs/design/v29/concepts.html?concept=rail&view=layers');
    await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
    await page.getByRole('button', { name: 'Compare', exact: true }).click();
    await expect(page.locator('.comparison-summary')).not.toContainText(
      'Calculating',
    );
    await page.screenshot({
      path: path.join(output, `rail-${width}-comparison.png`),
    });
  }
  writeFileSync(
    path.join(output, 'observations.json'),
    JSON.stringify(observations, null, 2) + '\n',
  );
  expect(errors).toEqual([]);
});
