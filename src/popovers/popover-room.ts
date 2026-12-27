/**
 * Room that a popover has beside its button. It never gets higher than that, or it would lie over the button, and it
 * ends in the middle of a line, so that people see that something follows. The style sheet reads both numbers.
 *
 * @module
 */

/**
 * Finds where a popover that scrolls has to end: in the middle of its last line that fits. In the gap between two
 * lines, it would look complete.
 *
 * @param popover - Popover that is open.
 * @returns The distance from its upper edge, inside the frame, in pixels.
 */
function findLastLine(popover: HTMLElement): number {
  const box = popover.getBoundingClientRect()
  const start = box.top - popover.scrollTop
  const end = box.height - popover.clientTop
  const range = document.createRange()
  const words = document.createTreeWalker(popover, NodeFilter.SHOW_TEXT)
  let last = 0
  while (words.nextNode()) {
    range.selectNode(words.currentNode)
    for (const { top, height, width } of range.getClientRects()) {
      const middle = top + height / 2 - start
      if (width > 1 && middle < end) last = Math.max(last, middle)
    }
  }
  return last || end
}

/**
 * Fits a popover into the room beside its button. One that has to scroll becomes a stop of the Tab key, because
 * otherwise nobody would reach its end with the keyboard in Safari.
 *
 * @param popover - Popover that is open or about to open. Its button stands directly before it.
 */
export function fitPopover(popover: HTMLElement): void {
  const { style, scrollTop } = popover
  const { top, bottom } = popover.previousElementSibling!.getBoundingClientRect()
  const roomBelow = document.documentElement.clientHeight - bottom
  style.setProperty('--dbf-popover-room', `${Math.max(top, roomBelow)}px`)
  style.removeProperty('--dbf-popover-end')
  if (popover.scrollHeight <= popover.clientHeight) return
  popover.tabIndex = 0
  style.setProperty('--dbf-popover-end', `${findLastLine(popover) + popover.clientTop}px`)
  popover.scrollTop = scrollTop
}

/**
 * Keeps a popover in its room as long as it is open: while the page scrolls and when the window changes. When it opens
 * again, it begins at its top.
 *
 * @param popover - Popover that is about to open. Its lines can be measured only once it is open, which the browser may
 *   show before it reports that.
 * @param closed - Signal that comes when the popover closes.
 */
export function keepFitted(popover: HTMLElement, closed: AbortSignal): void {
  /**
   * Fits the popover again, unless people only scroll in it.
   *
   * @param event - What has changed around the popover.
   */
  function refit({ type, target }: Event): void {
    if (type !== 'scroll' || target !== popover) fitPopover(popover)
  }

  popover.removeAttribute('tabindex')
  fitPopover(popover)
  requestAnimationFrame(() => !closed.aborted && fitPopover(popover))
  const options = { capture: true, passive: true, signal: closed }
  window.addEventListener('scroll', refit, options)
  window.addEventListener('resize', refit, options)
  closed.addEventListener('abort', () => (popover.scrollTop = 0))
}
