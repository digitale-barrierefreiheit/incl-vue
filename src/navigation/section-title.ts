/**
 * Titles of the sections of a page.
 *
 * @module
 */

/**
 * Headings of a page.
 */
const HEADINGS = 'h1, h2, h3, h4, h5, h6'

/**
 * Finds the title of a section, which a link may name by its heading or by the element around it.
 *
 * @param sectionId - Id of the section, if the link names one.
 * @returns The heading, the title that opens the section, or the section itself if it has neither;
 *   `null` if the page has no such section.
 */
export function findSectionTitle(sectionId: string | undefined): HTMLElement | null {
  const section = sectionId === undefined ? null : document.getElementById(sectionId)
  if (!section || section.matches(HEADINGS)) return section
  const { parentElement: frame } = section
  if (frame instanceof HTMLDetailsElement) return frame.querySelector('summary')
  return section.querySelector<HTMLElement>(HEADINGS) ?? section
}
