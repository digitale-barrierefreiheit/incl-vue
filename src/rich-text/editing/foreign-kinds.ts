/**
 * What becomes of a part of a page from another program: a heading, a paragraph or an entry of a list.
 *
 * @module
 */
import { HEADINGS } from './foreign-headings.ts'
import { BLOCKS } from './foreign-page.ts'

/**
 * What a line becomes.
 */
export interface LineKind {
  /** Name of its element, or of the list to which it belongs. */
  name: string
  /**
   * What tells its list from others: the element, or the number or the look that an office program gives it. Without it,
   * the line belongs to none.
   */
  list?: unknown
  /** Level of the entry, if its list stands in another one. */
  level?: number
  /** Whether its list goes on with the numbers of another one. */
  goesOn?: boolean
}

/**
 * Kind of every line of which nobody says anything else.
 */
export const PARAGRAPH: LineKind = { name: 'p' }

/**
 * Number and level of the list to which a paragraph from Word belongs, in its `style`.
 */
const WORD_LIST = /\bl(\d+) level(\d)/

/**
 * Sign or number that Word or PowerPoint writes before an entry.
 */
const LIST_SIGNS = '[style*="mso-list"], [style*="mso-special-format"]'

/**
 * Sign that counts. The „o“ before entries of the second level is none.
 */
const NUMBER = /\d|\w[.)]/

/**
 * Reads what tells a list from others. Word in the browser makes a list of its own out of every entry, and names the
 * level there.
 *
 * @param list - The list.
 * @returns The kind of its lines.
 */
function readList(list: HTMLElement): LineKind {
  return {
    name: list.localName,
    list,
    level: Number(list.querySelector('li')?.dataset.ariaLevel ?? 1),
    goesOn: Number(list.getAttribute('start')) > 1,
  }
}

/**
 * Takes the sign from an entry that Word or PowerPoint sends as a paragraph, and reads what it says about the list.
 *
 * @param part - Paragraph of such a program.
 * @returns The kind of its line, or `undefined` if it is no entry.
 */
function takeSign(part: Element): LineKind | undefined {
  const [, list, level] = WORD_LIST.exec(part.getAttribute('style') ?? '') ?? []
  const sign = part.querySelector(LIST_SIGNS)
  if (!list && !sign) return undefined
  sign?.remove()
  return {
    name: NUMBER.test(sign?.textContent ?? '') ? 'ol' : 'ul',
    list: list ?? sign!.getAttribute('style'),
    level: Number(level ?? (/\d/.test(part.className) ? 2 : 1)),
  }
}

/**
 * Tells what the lines of a part become. In an entry with a heading, such as a card, they stay on their own, and a list
 * in a list becomes a part of the outer one.
 *
 * @param part - Part of a page whose content stands below that of others.
 * @param around - Kind of the lines around it.
 * @returns The kind of its lines.
 */
export function readKind(part: Element, around: LineKind): LineKind {
  if (part.matches(HEADINGS)) return { name: `h${part.getAttribute('aria-level')}` }
  const isEntry = part.matches('li')
  if (isEntry && part.querySelector(HEADINGS)) return PARAGRAPH
  if (around.list) return around
  if (isEntry) return { name: 'ul', list: part }
  if (part.matches('ul, ol')) return readList(part as HTMLElement)
  const isLine = !part.querySelector(BLOCKS)
  return (isLine && takeSign(part)) || around
}
