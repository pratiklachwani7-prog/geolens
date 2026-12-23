import { test, expect } from '@playwright/test';
import { initialWorkspace } from '../../src/domain/workspace';

test('dense maps bound permanent labels and reveal the selected marker name without hiding points', async ({
  page,
}) => {
  await page.route('https://tile.openstreetmap.org/**', (r) => r.abort());
  await page.route('https://photon.komoot.io/**', (r) => r.abort());
  const workspace = initialWorkspace();
  workspace.settings.theme = 'grid';
  workspace.places = Array.from({ length: 1000 }, (_, i) => ({
    id: `dense:${i}`,
    name: `Dense ${i}`,
    lat: 20 + (i % 30) * 0.02,
    lon: 72 + Math.floor(i / 30) * 0.02,
    kind: 'custom point',
    admin: 'fixture',
    countryCode: '',
    custom: true,
    sequence: i,
  }));
  await page.addInitScript(
    (w) => localStorage.setItem('geolens.workspace.v1', JSON.stringify(w)),
    workspace,
  );
  await page.goto('/#map');
  await expect(page.locator('.geolens-marker')).toHaveCount(1000);
  await expect
    .poll(() => page.locator('.place-label').count())
    .toBeLessThanOrEqual(101);
  const selected = page.getByRole('button', {
    name: '1000. Dense 999',
    exact: true,
  });
  await selected.focus();
  await page.keyboard.press('Enter');
  await expect(selected).toBeFocused();
  await expect(
    page.getByRole('tooltip', { name: 'Dense 999', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByTestId('location-card').last().locator('.place-select'),
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText(/Labels are sampled/)).toBeVisible();
});

test.use({ serviceWorkers: 'block' });
