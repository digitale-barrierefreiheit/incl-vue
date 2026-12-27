/**
 * Height of a column at the end of the page. The footer pushes a column up there, the further the higher it
 * is. So everything in it would move as soon as a group opens or closes.
 *
 * @module
 */

/**
 * Property by which the CSS of the design system knows how high a column may get, if that is less than the
 * window.
 */
const HEIGHT_PROPERTY = '--dbf-list-height'

/**
 * Measures the margin below a column.
 *
 * @param column - Column beside the text.
 * @returns The height of the margin in pixels.
 */
function measureMargin(column: HTMLElement): number {
  return parseFloat(getComputedStyle(column).marginBlockEnd)
}

/**
 * Measures how much height a column takes on the page.
 *
 * @param column - Column beside the text.
 * @returns The height of the column with the margin below it, in pixels.
 */
export function measureOuterHeight(column: HTMLElement): number {
  return column.getBoundingClientRect().height + measureMargin(column)
}

/**
 * Lets a column that has got lower take as much height as before, with a margin below it.
 *
 * @param column - Column beside the text.
 * @param outerHeight - Height that it shall take, in pixels.
 */
export function fillHeight(column: HTMLElement, outerHeight: number): void {
  const missing = outerHeight - measureOuterHeight(column)
  if (missing > 0) column.style.marginBlockEnd = `${measureMargin(column) + missing}px`
}

/**
 * Lets a column that the footer has pushed up get only as high as there is room above the footer.
 *
 * @param column - Column beside the text.
 * @param top - Distance to the top of the window in pixels that it shall have.
 */
export function limitHeight(column: HTMLElement, top: number): void {
  const box = column.getBoundingClientRect()
  const pushed = top - box.top
  if (pushed > 0) column.style.setProperty(HEIGHT_PROPERTY, `${box.height - pushed}px`)
}

/**
 * Gives a column its own height again.
 *
 * @param column - Column beside the text, or a navigation that has been one.
 */
export function releaseHeight(column: HTMLElement): void {
  column.style.removeProperty(HEIGHT_PROPERTY)
  column.style.removeProperty('margin-block-end')
}
