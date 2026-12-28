/**
 * Headings of other programs. Their levels can begin anywhere and go down to the sixth, but a text has two of them here.
 *
 * @module
 */
import { listParts } from './foreign-page.ts'

/**
 * Selector of all headings, once Word in the browser has got its own.
 */
export const HEADINGS = '[role="heading"], h1, h2, h3, h4, h5, h6'

/**
 * Words in the style of a heading. Word in the browser sends headings as such paragraphs.
 */
const STYLED_WORDS = 'p [data-ccp-parastyle^="heading"]'

/**
 * Makes headings out of the paragraphs that Word in the browser sends for them.
 *
 * @param page - Page of another program.
 */
function markStyledHeadings(page: Document): void {
  for (const words of listParts(page, STYLED_WORDS)) {
    const level = words.dataset.ccpParastyle!.replace(/\D/g, '')
    const heading = words.closest('p')!
    heading.setAttribute('role', 'heading')
    heading.setAttribute('aria-level', level)
  }
}

/**
 * Reads the level of a heading.
 *
 * @param heading - The heading.
 * @returns The level. Where an element only has the role of a heading, it is the second one.
 */
function readLevel({ ariaLevel, localName }: HTMLElement): number {
  const [level = 2] = /\d/.exec(localName) ?? []
  return Number(ariaLevel ?? level)
}

/**
 * Gives every heading of a text one of the two levels that the editor has: the highest level becomes the second one,
 * because the first belongs to the title of the page, and every other becomes the third.
 *
 * @param page - Page of another program.
 */
export function rankHeadings(page: Document): void {
  markStyledHeadings(page)
  const headings = listParts(page, HEADINGS)
  const levels = headings.map(readLevel)
  const highest = Math.min(...levels)
  headings.forEach((heading, index) => {
    heading.setAttribute('aria-level', levels[index] === highest ? '2' : '3')
  })
}
