/**
 * Scrolls to what people have to see now.
 *
 * @module
 */

/**
 * Brings an element into view at once, also on a page that scrolls smoothly.
 *
 * @param element - Element of the page.
 * @param block - Where the element has to stand: anywhere in the window, so that nothing moves if it is
 *   in view already, or at its beginning.
 */
export function bringIntoView(element: HTMLElement, block: 'nearest' | 'start' = 'nearest'): void {
  element.scrollIntoView({ block, behavior: 'instant' })
}
