/** Render the original SVG brand into exact installed-app sizes; no network. */
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const svg = await readFile(
  new URL('../public/icons/icon.svg', import.meta.url),
  'utf8',
);
const browser = await chromium.launch();
try {
  const context = await browser.newContext({
    deviceScaleFactor: 1,
    serviceWorkers: 'block',
  });
  await context.route('**/*', (route) => route.abort('blockedbyclient'));
  const page = await context.newPage();
  for (const size of [192, 512]) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(
      `<style>body{margin:0}svg{display:block;width:100%;height:100%}</style>${svg}`,
    );
    await page.screenshot({
      path: fileURLToPath(
        new URL(`../public/icons/icon-${size}.png`, import.meta.url),
      ),
      clip: { x: 0, y: 0, width: size, height: size },
    });
  }
  await writeFile(new URL('../public/favicon.svg', import.meta.url), svg);
} finally {
  await browser.close();
}
