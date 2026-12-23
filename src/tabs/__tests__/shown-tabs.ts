/**
 * Tabs as people see them on the page of a test.
 *
 * @module
 */

/**
 * Finds the name of a section.
 *
 * @param words - Words of the name.
 * @returns The link or tab.
 */
export function findName(words: string): HTMLElement {
  return [...document.querySelectorAll<HTMLElement>('.tab')].find(
    ({ textContent }) => textContent === words,
  )!
}

/**
 * Lists the sections that are not hidden.
 *
 * @returns Ids of the sections.
 */
export function listOpenSections(): string[] {
  return [...document.querySelectorAll('.tab-panel:not([hidden])')].map(({ id }) => id)
}
