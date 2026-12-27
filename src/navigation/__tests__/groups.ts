/**
 * Groups of links on the page of a test.
 *
 * @module
 */
import { nextTick } from 'vue'

/**
 * Finds a group.
 *
 * @param title - Title of the group.
 * @returns The group on the page.
 */
export function findGroup(title: string): HTMLDetailsElement {
  const titles = [...document.querySelectorAll('.navigation-group-title')]
  return titles.find(({ textContent }) => textContent === title)!
    .parentElement as HTMLDetailsElement
}

/**
 * Finds out which groups are open.
 *
 * @param page - Element around the navigation.
 * @returns The titles of the open groups in their order.
 */
export function listOpenGroups(page: ParentNode = document): (string | null)[] {
  return [...page.querySelectorAll('.navigation-group[open] > summary')].map(
    ({ textContent }) => textContent,
  )
}

/**
 * Clicks on the title of a group and waits until the browser has told that the group has opened or closed.
 *
 * @param group - Group to open or to close.
 */
export async function clickTitle(group: HTMLDetailsElement): Promise<void> {
  const hasToggled = new Promise((resolve) =>
    group.addEventListener('toggle', resolve, { once: true }),
  )
  group.querySelector('summary')!.click()
  await hasToggled
  await nextTick()
}
