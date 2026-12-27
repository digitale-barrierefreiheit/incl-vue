/**
 * Edges of the window that the heads and the actions of data tables cover while they stay in view. The browser has to
 * know: so neither covers what the keyboard gives the focus, and nobody misses a row who pages with the space bar.
 *
 * @module
 */

/**
 * Edges of the window that something can cover, as the styles name them.
 */
type Edge = 'insetBlockStart' | 'insetBlockEnd'

/**
 * Parts of all data tables on the page that can stay in view.
 */
const STICKY_PARTS = '.data-table thead, .data-table-actions'

/**
 * Measures how much a part covers at an edge of the window. Where it does not stay in view, its styles name no distance
 * or one far beyond the window.
 *
 * @param part - Heads or actions of a table.
 * @param edge - Edge of the window.
 * @returns The length in pixels, 0 for a part that scrolls with the rows.
 */
export function measureCover(part: HTMLElement, edge: Edge): number {
  const { position, [edge]: distance } = getComputedStyle(part)
  const length = part.offsetHeight + parseFloat(distance)
  return position === 'sticky' && part.offsetHeight > 0 && length > 0 ? length : 0
}

/**
 * Finds the part that covers most at an edge.
 *
 * @param edge - Edge of the window.
 * @returns The length as styles write it, or an empty text if nothing covers the edge.
 */
function findGreatestCover(edge: Edge): string {
  const parts = [...document.querySelectorAll<HTMLElement>(STICKY_PARTS)]
  const length = Math.max(0, ...parts.map((part) => measureCover(part, edge)))
  return length > 0 ? `${length}px` : ''
}

/**
 * Tells the browser which part of the window is free, and the styles of what sticks there itself, which takes that room
 * back.
 */
export function keepEdgesFree(): void {
  const [start, end] = [findGreatestCover('insetBlockStart'), findGreatestCover('insetBlockEnd')]
  const { style } = document.documentElement
  style.scrollPaddingBlockStart = start
  style.scrollPaddingBlockEnd = end
  style.setProperty('--dbf-covered-start', start)
  style.setProperty('--dbf-covered-end', end)
}
