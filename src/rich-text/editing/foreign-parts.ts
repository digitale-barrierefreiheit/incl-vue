/**
 * Parts of a text that this editor does not have. A text with one of them comes from another editor and would lose
 * something here.
 *
 * @module
 */
import { listParts, readPage } from './foreign-page.ts'

/**
 * Elements that no button makes, such as pictures and tables.
 */
const OTHER_ELEMENTS = ':not(h2, h3, p, ul, ol, li, a, b, br, span, strong)'

/**
 * Lists and headings in a list, and a second paragraph in an entry.
 */
const INNER_BLOCKS = ':is(ul, ol) :is(ul, ol, h2, h3), li p ~ p'

/**
 * Places to which links lead, and lists that do not count from 1.
 */
const PLACES_AND_NUMBERS = '[id], [name], ol[start], ol[type], li[value]'

/**
 * Signs that a style sheet draws, and whole parts of a text in another language.
 */
const SIGNS_AND_LANGUAGES = 'span:empty, [lang]:not(span, [lang|="de"])'

/**
 * Selector of everything that this editor does not have.
 */
const FOREIGN_PARTS = [OTHER_ELEMENTS, INNER_BLOCKS, PLACES_AND_NUMBERS, SIGNS_AND_LANGUAGES].join()

/**
 * Tells whether the editor can take over a text without a loss.
 *
 * @param html - The text as HTML.
 * @returns Whether it holds nothing that the editor does not have.
 */
export function fitsEditor(html: string): boolean {
  return listParts(readPage(html), FOREIGN_PARTS).length === 0
}
