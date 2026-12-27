/**
 * Keeps people in their text while they use the buttons of a bar, so that they can go on writing at once.
 *
 * @module
 */
import { isWriting, TEXTS } from '../shared/texts.ts'

/**
 * What lies above the page. A setting in there keeps the focus, or a popover would close.
 */
const LAYERS = 'dialog, [popover]'

/**
 * Keeps the focus in a text, and what is marked there, when people click in a bar, also right beside a button. If a
 * program with which they dictate presses a button and takes the focus along, it returns to the text at once.
 *
 * @param bar - Bar with buttons.
 * @param end - Signal that comes when the bar leaves the page.
 */
export function guardTextFocus(bar: HTMLElement, end: AbortSignal): void {
  /**
   * Text that has lost the focus just now. With a key, the focus moves some time before the press.
   */
  let textBefore: HTMLElement | undefined

  /**
   * Keeps a click in the bar from moving the focus. The document listens for it: NVDA would say „anklickbar“ before
   * every text in a bar that does so itself.
   *
   * @param press - Press of the pointer anywhere on the page.
   */
  function holdFocus(press: MouseEvent): void {
    if (!bar.contains(press.target as Node) || bar.contains(document.activeElement)) return
    if (isWriting() || getSelection()?.toString()) press.preventDefault()
  }

  /**
   * Notes that a text loses the focus.
   *
   * @param event - Focus that leaves an element.
   */
  function noteText({ target }: FocusEvent): void {
    if (!(target instanceof HTMLElement) || !target.matches(TEXTS)) return
    textBefore = target
    setTimeout(() => (textBefore = undefined))
  }

  /**
   * Gives the focus back to the text.
   *
   * @param click - Click anywhere on the page.
   */
  function returnToText({ target }: MouseEvent): void {
    if (!(target instanceof Element) || !bar.contains(target)) return
    if (!target.closest(LAYERS)) textBefore?.focus({ preventScroll: true })
  }

  document.addEventListener('mousedown', holdFocus, { signal: end })
  document.addEventListener('focusout', noteText, { signal: end })
  document.addEventListener('click', returnToText, { capture: true, signal: end })
}
