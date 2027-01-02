import { test, expect } from '@playwright/test';
import { openTask, sizeTaskSheet } from '../task-navigation';

test.use({ serviceWorkers: 'block' });
test.beforeEach(async ({ context }) => {
  await context.route('**/*', (r) =>
    new URL(r.request().url()).hostname === '127.0.0.1'
      ? r.continue()
      : r.abort('blockedbyclient'),
  );
});

test('a place enquiry survives a task change without sending a provider request', async ({
  page,
}) => {
  let providerRequests = 0;
  page.on('request', (request) => {
    if (new URL(request.url()).hostname === 'photon.komoot.io')
      providerRequests++;
  });
  await page.goto('/');
  const search = page.getByRole('link', {
    name: 'Places',
    exact: true,
  });
  await search.click();
  await page
    .getByLabel('Search for a place', { exact: true })
    .fill('Unsubmitted enquiry');
  await page.getByRole('link', { name: 'Layers', exact: true }).click();
  await search.click();
  await expect(
    page.getByLabel('Search for a place', { exact: true }),
  ).toHaveValue('Unsubmitted enquiry');
  expect(providerRequests).toBe(0);
});

test('returning to the workspace restores its inspector scroll position', async ({
  page,
}) => {
  // Short enough that the compact five-place workspace must scroll past 240px.
  await page.setViewportSize({ width: 1280, height: 560 });
  await page.goto('/');
  await page
    .getByRole('button', { name: 'Try five Indian cities', exact: true })
    .click();
  const content = page.locator('.sidebar-content');
  await content.evaluate((el) => {
    el.scrollTop = 240;
  });
  await expect.poll(() => content.evaluate((el) => el.scrollTop)).toBe(240);
  await page.getByRole('link', { name: 'Layers', exact: true }).click();
  await openTask(page, 'Workspace');
  await expect.poll(() => content.evaluate((el) => el.scrollTop)).toBe(240);
});

test('phone task panes resize the map without covering it and retain non-drag controls', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#new');
  for (const expanded of [false, true]) {
    if (expanded) await sizeTaskSheet(page, 'Expand details sheet');
    const map = await page.locator('.map-canvas').boundingBox();
    const panel = await page.locator('.sidebar').boundingBox();
    expect(map!.height).toBeGreaterThanOrEqual(140);
    expect(map!.y + map!.height).toBeLessThanOrEqual(panel!.y + 1);
    await expect(
      page.getByRole('link', { name: 'Places', exact: true }),
    ).toContainText('Places');
  }
});

test('five primary tasks share one workspace with visible search and secondary settings', async ({
  page,
}) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  await expect(nav.getByRole('link')).toHaveCount(5);
  await expect(
    nav.getByRole('link', { name: 'Places', exact: true }),
  ).toHaveAttribute('aria-current', 'page');
  await expect(
    page.getByRole('button', { name: 'Find places', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Settings', exact: true }),
  ).toBeVisible();
  const canvas = await page.locator('.map-canvas').elementHandle();
  await nav.getByRole('link', { name: 'Layers', exact: true }).click();
  await expect(
    page.getByText('Groups of places', { exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await expect(page.getByLabel('App theme', { exact: true })).toBeVisible();
  await openTask(page, 'Saved');
  await expect(
    page.getByRole('heading', { name: 'Your maps', exact: true }),
  ).toBeVisible();
  expect(
    await canvas!.evaluate(
      (el) => el === document.querySelector('.map-canvas'),
    ),
  ).toBe(true);
});
