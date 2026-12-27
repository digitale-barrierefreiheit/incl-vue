/**
 * Height of the box of a selection list. It ends in the middle of a name, so that everyone sees that the list
 * goes on, also where a scroll bar only shows while people scroll.
 *
 * @module
 */
import { listShownRows, measureFirstLine } from './box-rows.ts'

/**
 * Custom property from which the CSS takes the height.
 */
const HEIGHT = '--dbf-selection-list-height'

/**
 * Number of rows that a box shows at least, the last of them in part. With fewer, the whole list is easier to
 * use.
 */
const FEWEST_ROWS = 4

/**
 * Difference in pixels that comes from the browser, which rounds the place of a row.
 */
const ROUNDING = 1

/**
 * Lets the box that is being set up end in the middle of a name.
 *
 * @param getBox - Returns the box.
 * @param isSearching - Tells whether people search. Then a box stays a box and a whole list a whole list, or
 *   everything below would jump with a letter.
 * @returns Measures the rows and gives the box its height. The last row shows as a whole, and all rows do in a
 *   window that is too small for a box.
 */
export function useBoxHeight(getBox: () => HTMLElement, isSearching: () => boolean): () => void {
  let isWindowTooSmall = false

  return () => {
    const box = getBox()
    const { scrollTop } = box
    box.style.removeProperty(HEIGHT)
    const limit = parseFloat(getComputedStyle(box).maxBlockSize)
    const cuts = listShownRows(box).map((row) => box.clientTop + measureFirstLine(row))
    const fittingCuts = cuts.filter((cut) => cut <= limit + ROUNDING)
    if (!isSearching()) isWindowTooSmall = fittingCuts.length < FEWEST_ROWS
    const showsAll = isWindowTooSmall || fittingCuts.length === cuts.length
    const height = showsAll ? 'none' : `${fittingCuts.at(-1)}px`
    if (fittingCuts.length > 0) box.style.setProperty(HEIGHT, height)
    box.scrollTop = scrollTop
  }
}
