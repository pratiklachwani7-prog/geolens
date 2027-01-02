import type { Page } from '@playwright/test';

/** Legacy task names map to the current visible intent without changing assertions. */
export async function openTask(page: Page, task: string) {
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  if (['Search', 'New pin', 'Maps', 'Home', 'Workspace'].includes(task)) {
    await nav.getByRole('link', { name: 'Places', exact: true }).click();
    const intent =
      task === 'Search' || task === 'New pin'
        ? page.getByRole('button', { name: 'Find places', exact: true })
        : page.getByRole('button', { name: /^On this map \(/ });
    if ((await intent.getAttribute('aria-pressed')) !== 'true')
      await intent.click();
    return;
  }
  if (task === 'Settings')
    return page.getByRole('button', { name: 'Settings', exact: true }).click();
  return nav
    .getByRole('link', {
      name: task === 'Saved' ? 'Maps' : task,
      exact: true,
    })
    .click();
}

export async function openMapActions(page: Page) {
  const summary = page.getByText('Map actions', { exact: true });
  if (
    !(await summary.evaluate(
      (el) => (el.parentElement as HTMLDetailsElement).open,
    ))
  )
    await summary.click();
}
export async function sizeTaskSheet(page: Page, label: string) {
  await page.getByRole('button', { name: 'Panel layout', exact: true }).click();
  await page.getByRole('button', { name: label, exact: true }).click();
}

export const basemapMenu = (page: Page) =>
  page.locator('.basemap-control > summary');
export async function chooseBasemap(
  page: Page,
  name: 'Atlas' | 'Streets' | 'Muted' | 'Detailed' | 'Bright',
) {
  await basemapMenu(page).click();
  await page
    .getByRole('group', { name: 'Map style', exact: true })
    .getByRole('button', { name: new RegExp(`^${name}`) })
    .click();
}
