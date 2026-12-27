/**
 * Navigations of the test app and what people see of them.
 *
 * @module
 */
import type { Locator, Page } from '@playwright/test'
import { waitForDrawing } from './pages.ts'

/**
 * Finds a navigation.
 *
 * @param page - Page of the test app.
 * @param name - Name of the navigation.
 * @returns The navigation.
 */
export function findNavigation(page: Page, name: string): Locator {
  return page.getByRole('navigation', { name, exact: true })
}

/**
 * Lists the marked entries of a navigation.
 *
 * @param navigation - Navigation of the page.
 * @returns The links that screen readers read out as the current ones.
 */
export function findMarked(navigation: Locator): Locator {
  return navigation.locator('a[aria-current]')
}

/**
 * Finds the title that opens and closes a group of links.
 *
 * @param navigation - Navigation of the page.
 * @param title - Words of the title.
 * @returns The title.
 */
export function findGroupTitle(navigation: Locator, title: string): Locator {
  return navigation.locator('.navigation-group-title', { hasText: title })
}

/**
 * Opens or closes groups of a navigation, one after another as people do. A title holds its place until the
 * browser has drawn what has changed.
 *
 * @param navigation - Navigation of the page.
 * @param titles - Titles of the groups.
 */
export async function clickTitles(navigation: Locator, ...titles: string[]): Promise<void> {
  for (const title of titles) {
    await findGroupTitle(navigation, title).click()
    await waitForDrawing(navigation.page())
  }
}

/**
 * Lists the groups of a navigation that are open, also in a closed menu.
 *
 * @param navigation - Navigation of the page.
 * @returns The titles of the groups in their order.
 */
export function listOpenGroups(navigation: Locator): Promise<string[]> {
  return navigation.locator('.navigation-group[open] > summary').allTextContents()
}

/**
 * Lists the entries and titles of a column that people see as a whole.
 *
 * @param column - Navigation beside the text.
 * @returns The words of each in their order.
 */
export function listSeen(column: Locator): Promise<string[]> {
  return column.evaluate((element) => {
    const edges = element.getBoundingClientRect()
    return [...element.querySelectorAll('a, summary')]
      .filter((entry) => {
        const { top, bottom } = entry.getBoundingClientRect()
        const isInColumn = top >= edges.top - 1 && bottom <= edges.bottom + 1
        return isInColumn && top >= -1 && bottom <= innerHeight + 1 && entry.checkVisibility()
      })
      .map((entry) => entry.textContent.trim())
  })
}
