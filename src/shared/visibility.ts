/**
 * Finds out what people can see of a page.
 *
 * @module
 */

/**
 * Tells whether the browser shows an element, unlike one in a closed menu or group.
 *
 * @param element - Element of the page.
 * @returns Whether it shows the element, as far as an older browser knows.
 */
export function isShown(element: Element): boolean {
  return !('checkVisibility' in element) || element.checkVisibility()
}

/**
 * Tells whether an element stands in the window.
 *
 * @param element - Element of the page.
 * @returns Whether people can see at least a part of the element.
 */
export function isInWindow(element: Element): boolean {
  const { top, bottom, height } = element.getBoundingClientRect()
  return height > 0 && bottom > 0 && top < window.innerHeight && isShown(element)
}
