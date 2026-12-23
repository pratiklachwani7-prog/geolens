import type { Page } from '@playwright/test';

/** Task navigation keeps functional tests aligned with the three-destination IA. */
export async function openTask(page: Page, task: string) {
  if (task === 'Search' || task === 'New pin')
    return page
      .getByRole('link', { name: 'Search places or trains', exact: true })
      .click();
  if (task === 'Settings')
    return page.getByRole('button', { name: 'Settings', exact: true }).click();
  return page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', {
      name: task === 'Maps' || task === 'Home' ? 'Workspace' : task,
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
