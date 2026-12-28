/**
 * Turns a text from another program into one that this editor knows, with its headings, lists, links and bold words.
 *
 * @module
 */
import { rankHeadings } from './foreign-headings.ts'
import { PARAGRAPH, type LineKind } from './foreign-kinds.ts'
import { readLines, type Line } from './foreign-lines.ts'
import { readPage } from './foreign-page.ts'
import { removeRemains } from './foreign-remains.ts'

/**
 * Two line breaks and more in a row. They stand for a new paragraph.
 */
const GAP = /(<br\b[^>]*>(\s|&nbsp;)*){2,}/gi

/**
 * List to which entries may still come.
 */
interface OpenList {
  /** Kind of its first line. */
  kind: LineKind
  /** Its element. */
  element: HTMLElement
}

/**
 * Tells whether a line says anything. Most others are only there for the distance between two paragraphs, and an empty
 * row of a table holds nothing but semicolons.
 *
 * @param line - Line of a text.
 * @returns Whether it holds words.
 */
function hasWords({ words }: Line): boolean {
  return /[^;\s]/.test(words.textContent)
}

/**
 * Tells whether a line belongs to the list before it. An entry of an inner list always does. Two lists with numbers
 * stay apart, unless the second one goes on with the numbers of the first.
 *
 * @param list - List that the line follows.
 * @param kind - Kind of the line.
 * @returns Whether it is one more entry.
 */
function isNextEntry(list: OpenList, kind: LineKind): boolean {
  if (kind.level! > 1) return true
  if (kind.name !== list.kind.name) return false
  return kind.name === 'ul' || Boolean(kind.goesOn) || kind.list === list.kind.list
}

/**
 * Builds a text out of lines.
 *
 * @param page - Page from which they come. Outside of it, their pictures would load and their scripts run.
 * @param lines - The lines.
 * @returns The text as HTML.
 */
function buildText(page: Document, lines: Line[]): string {
  const text = page.createElement('div')
  let list: OpenList | undefined
  for (const { kind, words } of lines.filter(hasWords)) {
    const isEntry = kind.list !== undefined
    const line = page.createElement(isEntry ? 'li' : kind.name)
    line.append(...words.childNodes)
    if (!isEntry) list = undefined
    else if (!list || !isNextEntry(list, kind)) {
      list = { kind, element: page.createElement(kind.name) }
      text.append(list.element)
    }
    ;(list?.element ?? text).append(line)
  }
  return text.innerHTML
}

/**
 * Turns a text from another program into one that this editor knows. Whatever it does not know falls away, but no words
 * that belong to the text.
 *
 * @param html - The text as HTML.
 * @param isPasted - Whether people paste it. Otherwise another editor has stored it as a whole.
 * @returns The new text as HTML.
 */
export function adoptText(html: string, isPasted = false): string {
  const page = readPage(html.replace(GAP, '<p>'))
  removeRemains(page, isPasted)
  rankHeadings(page)
  return buildText(page, readLines(page.body, PARAGRAPH))
}
