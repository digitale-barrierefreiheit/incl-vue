/**
 * Brings parts of the actions of a data table into view.
 *
 * @module
 */
import { bringIntoView } from '../shared/bring-into-view.ts'

/**
 * Room in pixels that stays free below what comes into view, for its focus ring.
 */
const ROOM = 8

/**
 * Shows a button of the actions or their message as a whole. Browsers calculate in different ways with actions that stay
 * at the edge of the window: in one of them, a piece would be missing at the lower edge.
 *
 * @param part - Button or message.
 */
export function showActionPart(part: HTMLElement): void {
  bringIntoView(part)
  const missing = part.getBoundingClientRect().bottom + ROOM - window.innerHeight
  if (missing > 0) window.scrollBy({ top: missing, behavior: 'instant' })
}

/**
 * Gives the focus to the first action. The page scrolls only as far as necessary, also in browsers that would move the
 * button to the middle of the window.
 *
 * @param actions - Element around the actions.
 */
export function focusFirstAction(actions: Element): void {
  const button = actions.querySelector('button')!
  button.focus({ preventScroll: true })
  showActionPart(button)
}
