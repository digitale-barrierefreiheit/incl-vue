/**
 * Focus on a text, from which the Tab key and screen readers then go on.
 *
 * @module
 */

/**
 * Moves the focus to an element, also to one that is no control, such as a heading. That takes the focus
 * only this once: the Tab key does not stop there.
 *
 * @param element - Element that shall have the focus.
 * @param options - How the browser moves the focus, such as without scrolling.
 */
export function focusText(element: HTMLElement, options?: FocusOptions): void {
  /**
   * Makes a text a text again as soon as the focus has moved on in the page. It stays where it is while
   * people look into another window.
   */
  function leaveText(): void {
    if (document.activeElement === element) return
    element.removeAttribute('tabindex')
    element.removeEventListener('blur', leaveText)
  }

  if (element.tabIndex < 0 && !element.hasAttribute('tabindex')) {
    element.tabIndex = -1
    element.addEventListener('blur', leaveText)
  }
  element.focus(options)
}
