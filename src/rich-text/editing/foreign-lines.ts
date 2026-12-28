/**
 * Lines of a page from another program, however deep they stand in its boxes.
 *
 * @module
 */
import { PARAGRAPH, readKind, type LineKind } from './foreign-kinds.ts'
import { BLOCKS } from './foreign-page.ts'

/**
 * Line of a text.
 */
export interface Line {
  /** What it becomes. */
  kind: LineKind
  /** Element around its words. */
  words: HTMLElement
}

/**
 * Begins a line.
 *
 * @param page - Page from which it comes.
 * @param marks - What stands around several lines, such as a link, and shall stand around this one, too.
 * @returns The element of the line, and the innermost one, into which its words go.
 */
function beginLine(page: Document, marks: Element[]): [words: HTMLElement, end: Element] {
  const words = page.createElement('div')
  const end = marks.reduce<Element>(
    (box, mark) => box.appendChild(mark.cloneNode() as Element),
    words,
  )
  return [words, end]
}

/**
 * Reads a cell of a table, whose lines come together.
 *
 * @param cell - The cell.
 * @returns Its words as HTML.
 */
function readCell(cell: HTMLTableCellElement): string {
  return readLines(cell, PARAGRAPH)
    .filter(({ words }) => words.textContent.trim())
    .map(({ words }) => words.innerHTML.trim())
    .join(' ')
}

/**
 * Reads a row of a table as a single line, with a semicolon between two cells.
 *
 * @param row - The row.
 * @returns The element around its words.
 */
function readRow(row: HTMLTableRowElement): HTMLElement {
  row.querySelectorAll('br').forEach((line) => line.replaceWith(' '))
  const words = row.ownerDocument.createElement('div')
  words.innerHTML = [...row.cells].map(readCell).join('; ')
  return words
}

/**
 * Reads the lines of a part that stands below others.
 *
 * @param part - Part of a page.
 * @param kind - Kind of the lines around it.
 * @param marks - What stands around it and belongs to every line of its own.
 * @returns Its lines, or `undefined` if the part stands within a line.
 */
function readBlock(part: Node, kind: LineKind, marks: Element[]): Line[] | undefined {
  if (!(part instanceof Element)) return undefined
  if (part instanceof HTMLTableRowElement && part.cells.length > 1) {
    return [{ kind, words: readRow(part) }]
  }
  if (part.matches(BLOCKS)) return readLines(part, readKind(part, kind), marks)
  return part.querySelector(BLOCKS) ? readLines(part, kind, [...marks, part]) : undefined
}

/**
 * Reads a part of a page line by line. The words of the lines leave the page.
 *
 * @param box - Part of the page.
 * @param kind - What its lines become, unless they say something else.
 * @param marks - What stands around the part and belongs to every line of its own, such as a link.
 * @returns The lines, also those without a word.
 */
export function readLines(box: Element, kind: LineKind, marks: Element[] = []): Line[] {
  const lines: Line[] = []
  let end: Element | undefined
  for (const part of [...box.childNodes]) {
    const block = readBlock(part, kind, marks)
    if (block) {
      lines.push(...block)
      end = undefined
      continue
    }
    if (!end) {
      const [words, innermost] = beginLine(box.ownerDocument, marks)
      lines.push({ kind, words })
      end = innermost
    }
    end.append(part)
  }
  return lines
}
