import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import saved from '../fixtures/saved-maps.json' with { type: 'json' };
import { openTask } from '../task-navigation';

test.use({ serviceWorkers: 'block' });
const TASKS = [
  'Search',
  'Workspace',
  'Trains',
  'Layers',
  'Measure',
  'Saved',
  'Settings',
];

/** 320x256 is a 1280x1024 window at 400% zoom; 844x390 is a turned phone. */
for (const [width, height, theme] of [
  [320, 256, 'light'],
  [320, 640, 'light'],
  [390, 844, 'dark'],
  [844, 390, 'light'],
  [768, 1024, 'dark'],
  [1440, 900, 'light'],
] as const)
  test(`every task fits, is reachable and accessible at ${width}x${height} (${theme})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.route('**/*', (route) =>
      new URL(route.request().url()).hostname === '127.0.0.1'
        ? route.continue()
        : route.abort('blockedbyclient'),
    );
    await page.addInitScript(
      ([map, theme]) => {
        if (!localStorage.getItem('geolens.workspace.v1'))
          localStorage.setItem('geolens.workspace.v1', map);
        localStorage.setItem(
          'geolens.preferences.v1',
          JSON.stringify({ theme, units: 'km' }),
        );
      },
      [JSON.stringify(saved.main), theme],
    );
    await page.goto('/');
    await expect(page.locator('.geolens-marker')).toHaveCount(4);
    const problems: string[] = [];
    for (const task of TASKS) {
      await openTask(page, task);
      await page.waitForTimeout(80);
      problems.push(
        ...(await page.evaluate((task) => {
          const found: string[] = [];
          const root = document.documentElement;
          if (root.scrollWidth > root.clientWidth)
            found.push(`${task}: page scrolls sideways`);
          for (const element of document.querySelectorAll<HTMLElement>(
            'button, a[href], select, input:not([type="hidden"]), summary',
          )) {
            if (
              !element.checkVisibility({ visibilityProperty: true }) ||
              element.closest('.leaflet-container') ||
              element.closest('.sr-only, .skip-link')
            )
              continue;
            const target =
              element.matches('input[type="checkbox"], input[type="radio"]') &&
              element.closest('label')
                ? element.closest('label')!
                : element;
            const box = target.getBoundingClientRect();
            const name =
              element.getAttribute('aria-label') ||
              element.textContent?.trim().slice(0, 40) ||
              element.tagName;
            if (box.left < -1 || box.right > root.clientWidth + 1)
              found.push(`${task}: "${name}" is cut off sideways`);
            const inline =
              element.matches('a') &&
              getComputedStyle(element).display === 'inline';
            if (!inline && (box.width < 24 || box.height < 24))
              found.push(
                `${task}: "${name}" is ${Math.round(box.width)}x${Math.round(box.height)}`,
              );
          }
          return found;
        }, task)),
      );
      const axe = await new AxeBuilder({ page })
        // Target size is measured above. Map pins may overlap: their position is
        // the information (WCAG 2.5.8 "essential") and each is also a list row.
        .disableRules(['target-size'])
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      for (const v of axe.violations)
        problems.push(
          `${task}: ${v.id}: ${v.nodes
            .slice(0, 3)
            .map((n) => n.target.join(' '))
            .join(' | ')}`,
        );
    }
    expect([...new Set(problems)]).toEqual([]);
  });

test('going back from a group returns to the same row in a long list', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const map = structuredClone(saved.main);
  map.groups = Array.from({ length: 30 }, (_, i) => ({
    ...map.groups[0],
    id: `g${i}`,
    name: `Trip ${i}`,
  }));
  await page.route('**/*', (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1'
      ? route.continue()
      : route.abort('blockedbyclient'),
  );
  await page.addInitScript(
    (raw) => localStorage.setItem('geolens.workspace.v1', raw),
    JSON.stringify(map),
  );
  await page.goto('/');
  await openTask(page, 'Layers');
  const row = page.getByRole('button', { name: /^Select group Trip 24 / });
  await row.click();
  const back = page.getByRole('button', { name: '← All groups' });
  await expect(back).toBeFocused();
  await expect(back).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(row).toBeFocused();
  await expect(row).toBeInViewport();
});
