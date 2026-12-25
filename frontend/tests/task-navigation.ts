import type { Page } from '@playwright/test';

/** Legacy task names map to the current visible intent without changing assertions. */
export async function openTask(page: Page, task: string) {
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  if (['Search', 'New pin', 'Maps', 'Home'].includes(task)) {
    await nav.getByRole('link', { name: 'Places', exact: true }).click();
    return task === 'Search' || task === 'New pin'
      ? page.getByRole('button', { name: 'Find places', exact: true }).click()
      : page.getByRole('button', { name: /^On this map \(/ }).click();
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
  const summary = page.locator('.map-menu > summary');
  if (
    !(await summary.evaluate(
      (el) => (el.parentElement as HTMLDetailsElement).open,
    ))
  )
    await summary.click();
}
