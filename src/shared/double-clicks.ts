/**
 * Clicks around something that opens above the page, such as a popover or a dialog: a double click opens it once or
 * closes it once, and so does an Enter key that people hold.
 *
 * @module
 */
import {
  DOUBLE_CLICK_TIME,
  ignoreClicks,
  ignoreHeldKey,
  ignoreSecondPress,
  isByPointer,
} from './second-press.ts'

/**
 * Lets the second click of a double click trigger nothing, neither after something has opened above the page nor after
 * the click that has closed it. If people close it with the Escape key instead, their next click counts.
 *
 * @param closed - Signal that comes when it closes.
 * @param openingTime - Time in milliseconds for which no click counts after it has opened.
 */
export function ignoreDoubleClicks(
  closed: AbortSignal,
  openingTime: number = DOUBLE_CLICK_TIME,
): void {
  /**
   * Time of the last click that has counted while it was open.
   */
  let clickedAt = -Infinity

  const countClicks = ignoreSecondPress(openingTime)
  document.addEventListener(
    'click',
    (click) => {
      if (isByPointer(click) && !click.defaultPrevented) clickedAt = performance.now()
    },
    { capture: true, signal: closed },
  )
  closed.addEventListener('abort', () => {
    countClicks()
    ignoreHeldKey()
    const rest = clickedAt + DOUBLE_CLICK_TIME - performance.now()
    if (rest > 0) ignoreClicks(rest)
  })
}
