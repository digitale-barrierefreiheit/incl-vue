/**
 * Makes sure that the focus comes back to where people have been before a dialog has opened. The browser gives it back to
 * the element that had it. In Safari, that is not the button that people have clicked, and it may be gone.
 *
 * @module
 */

/**
 * Prepares the way back, right before a dialog opens. A popover closes with that: if people came from there, they return
 * to its button.
 *
 * @param opener - Button or field with which people have opened the dialog, or `null` if they have not.
 * @param closed - Signal that comes when the dialog has closed.
 */
export function prepareFocusReturn(opener: HTMLElement | null, closed: AbortSignal): void {
  opener?.focus({ preventScroll: true })
  const focused = document.activeElement
  const popover = focused?.closest('[popover]')
  closed.addEventListener('abort', () => {
    const isGone = popover && focused!.getClientRects().length === 0
    if (isGone) (popover.previousElementSibling as HTMLElement | null)?.focus()
  })
}
