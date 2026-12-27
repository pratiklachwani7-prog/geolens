import { test, expect } from '@playwright/test';
import { initialWorkspace } from '../../src/domain/workspace';
import { openTask } from '../task-navigation';
import { mkdirSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';

function capture(name: string) {
  const folder = `../docs/evidence/v211/corrective/grouping/${test.info().project.name || 'chromium'}`;
  mkdirSync(folder, { recursive: true });
  return `${folder}/${name}.png`;
}

test.use({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
test.beforeEach(async ({ page, context }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  const w = initialWorkspace();
  w.settings.theme = 'grid';
  w.settings.mode = 'markers';
  w.groupSchemaVersion = 2;
  w.places = ['Dahod', 'Godhra', 'Ahmedabad'].map((name, i) => ({
    id: `compact:${i}`,
    name,
    lon: 72 + i,
    lat: 23 + i / 10,
    kind: 'city',
    countryCode: 'IN',
    admin: 'Owned fixture',
    custom: false,
    sequence: i,
  }));
  w.groups = [
    {
      id: 'compact:first',
      name: 'First group',
      color: '#147d70',
      visible: true,
      pointIds: ['compact:0'],
      mode: 'markers',
    },
    {
      id: 'compact:second',
      name: 'Second group',
      color: '#7755bb',
      visible: true,
      pointIds: ['compact:1'],
      mode: 'markers',
    },
  ];
  await page.addInitScript((w) => {
    if (!localStorage.getItem('geolens.workspace.v1'))
      localStorage.setItem('geolens.workspace.v1', JSON.stringify(w));
    localStorage.setItem(
      'geolens.preferences.v1',
      JSON.stringify({ theme: 'device', units: 'km' }),
    );
  }, w);
  await context.route('**/*', (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1'
      ? route.continue()
      : route.abort('blockedbyclient'),
  );
  await page.goto('/#map');
  await openTask(page, 'Workspace');
});

test('normal Places exposes one compact Select control, contextual grouping and a complete cancel', async ({
  page,
}) => {
  const selection = page.getByRole('region', {
    name: 'Group places',
    exact: true,
  });
  await expect(selection.getByRole('button')).toHaveCount(1);
  expect((await selection.boundingBox())!.height).toBeLessThanOrEqual(60);
  await page.screenshot({ path: capture('phone-light-normal') });
  await selection
    .getByRole('button', { name: 'Select locations for grouping', exact: true })
    .click();
  await expect(selection).toContainText('0 selected');
  await expect(
    selection.getByRole('button', { name: 'Create group', exact: true }),
  ).toHaveCount(0);
  await page
    .getByRole('checkbox', { name: 'Select Dahod for grouping', exact: true })
    .check();
  await page
    .getByRole('checkbox', { name: 'Select Godhra for grouping', exact: true })
    .check();
  await expect(selection).toContainText('2 selected');
  expect(
    (
      await new AxeBuilder({ page })
        .withRules(['label-content-name-mismatch'])
        .analyze()
    ).violations,
  ).toEqual([]);
  await expect(
    selection.getByRole('button', { name: 'Create group', exact: true }),
  ).toBeInViewport();
  await page.screenshot({ path: capture('phone-light-selection') });
  await selection
    .getByRole('button', { name: 'Create group', exact: true })
    .click();
  await page
    .getByLabel('Selected group name', { exact: true })
    .fill('Compact group');
  await page
    .getByRole('button', { name: 'Create group with 2 places', exact: true })
    .click();
  await expect(selection.getByRole('button')).toHaveCount(1);
  await expect(
    page.getByRole('checkbox', { name: /for grouping$/ }),
  ).toHaveCount(0);
  await selection
    .getByRole('button', { name: 'Select locations for grouping', exact: true })
    .click();
  await selection
    .getByRole('button', { name: 'Select all locations', exact: true })
    .click();
  await expect(selection).toContainText('3 selected');
  await selection
    .getByRole('button', { name: 'Cancel selecting locations', exact: true })
    .click();
  await selection
    .getByRole('button', { name: 'Select locations for grouping', exact: true })
    .click();
  await expect(selection).toContainText('0 selected');
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem('geolens.workspace.v1')!).selectedId,
    ),
  ).toBeNull();
  await selection
    .getByRole('button', { name: 'Cancel selecting locations', exact: true })
    .click();
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.screenshot({ path: capture('desktop-light-normal') });
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.screenshot({ path: capture('desktop-dark-normal') });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: capture('phone-dark-normal') });
});

test('per-place Add and Move update shared memberships directly without a Layers detour', async ({
  page,
}) => {
  const marker = await page.locator('.geolens-marker').nth(2).elementHandle();
  const row = page.locator('[data-location-id="compact:2"]');
  await row
    .getByLabel('Actions and coordinates for Ahmedabad', { exact: true })
    .click();
  const target = row.getByRole('combobox', {
    name: 'Group for Ahmedabad',
    exact: true,
  });
  await expect(target).toBeVisible();
  await row
    .getByRole('button', { name: 'Move Ahmedabad to group', exact: true })
    .scrollIntoViewIfNeeded();
  await expect(
    row.getByRole('button', { name: 'Add Ahmedabad to group', exact: true }),
  ).toBeInViewport();
  await page.screenshot({ path: capture('phone-membership-actions') });
  await target.selectOption('compact:first');
  await row
    .getByRole('button', { name: 'Add Ahmedabad to group', exact: true })
    .click();
  await expect(row).toContainText('First group');
  await target.selectOption('compact:second');
  await row
    .getByRole('button', { name: 'Add Ahmedabad to group', exact: true })
    .click();
  await expect(row).toContainText('First group, Second group');
  await target.selectOption('compact:second');
  await row
    .getByRole('button', { name: 'Move Ahmedabad to group', exact: true })
    .click();
  const current = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('geolens.workspace.v1')!),
  );
  expect(current.groups[0].pointIds).toEqual(['compact:0']);
  expect(current.groups[1].pointIds).toEqual(['compact:1', 'compact:2']);
  expect(current.selectedId).toBeNull();
  expect(await marker!.evaluate((node) => node.isConnected)).toBe(true);
  await page.reload();
  await expect(row.locator('.membership-label')).toHaveText(
    'Groups: Second group',
  );
});

test('uncommitted default colors follow current allocation while explicit draft colors stay unchanged', async ({
  page,
}) => {
  await page
    .getByRole('button', { name: 'Select locations for grouping', exact: true })
    .click();
  await page
    .getByRole('checkbox', { name: 'Select Dahod for grouping', exact: true })
    .check();
  await page.getByRole('button', { name: 'Create group', exact: true }).click();
  await page
    .getByLabel('Selected group name', { exact: true })
    .fill('Retained draft');
  const color = page.getByLabel('Selected group color', { exact: true });
  const firstDefault = await color.inputValue();
  await openTask(page, 'Layers');
  await page
    .getByRole('button', { name: 'Create a group', exact: true })
    .click();
  await page.getByLabel('New group name', { exact: true }).fill('Other group');
  await page.getByRole('button', { name: 'Create group', exact: true }).click();
  await openTask(page, 'Workspace');
  await expect(
    page.getByLabel('Selected group name', { exact: true }),
  ).toHaveValue('Retained draft');
  await expect(color).not.toHaveValue(firstDefault);
  await color.fill('#114477');
  await openTask(page, 'Layers');
  await openTask(page, 'Workspace');
  await expect(color).toHaveValue('#114477');
  await page
    .getByRole('button', { name: 'Create group with 1 places', exact: true })
    .click();
  const current = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('geolens.workspace.v1')!),
  );
  expect(
    current.groups.find((g: { name: string }) => g.name === 'Retained draft')
      .color,
  ).toBe('#114477');
});
