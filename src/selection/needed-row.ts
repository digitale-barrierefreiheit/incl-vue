/**
 * Row that people need in the box of a selection list: the one with the focus, or the chosen radio button.
 *
 * @module
 */
import { listShownRows, measureFirstLine } from './box-rows.ts'

/**
 * Finds the place at which a row stands in the middle of the box, so that people also see the rows before and
 * after it.
 *
 * @param box - The box.
 * @param row - One of its rows.
 * @returns How far to scroll the box, in pixels.
 */
function findMiddle(box: HTMLElement, row: HTMLElement): number {
  return row.offsetTop + (row.offsetHeight - box.clientHeight) / 2
}

/**
 * Finds the place at which the box shows its chosen radio button and the row before it, and ends in the middle
 * of a name as well.
 *
 * @param box - The box.
 * @param rows - The rows that show.
 * @returns How far to scroll the box, in pixels, or `undefined` if nothing before the choice is worth showing.
 */
function findChoice(box: HTMLElement, rows: HTMLElement[]): number | undefined {
  const index = rows.findIndex((row) => row.querySelector('[type="radio"]:checked'))
  const [rowBefore, row, ...rowsAfter] = rows.slice(Math.max(index - 1, 0))
  if (index < 1 || !rowBefore || !row) return undefined
  if (row.offsetTop + row.offsetHeight <= box.clientHeight) return 0
  const cuts = rowsAfter.map((other) => measureFirstLine(other) - box.clientHeight)
  return cuts.findLast((cut) => cut <= rowBefore.offsetTop) ?? cuts[0] ?? rowBefore.offsetTop
}

/**
 * Scrolls a box to the row that people need. The page around it does not scroll.
 *
 * @param box - The box.
 */
export function showNeededRow(box: HTMLElement): void {
  const rows = listShownRows(box)
  const focusedRow = rows.find((row) => row.contains(document.activeElement))
  const place = focusedRow ? findMiddle(box, focusedRow) : findChoice(box, rows)
  if (place !== undefined) box.scrollTop = place
}
