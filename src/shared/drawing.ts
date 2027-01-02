/**
 * Pictures that the browser draws of a page.
 *
 * @module
 */

/**
 * Calls a function after the browser has drawn the page twice. Until then it has also done what it does on its own, such
 * as giving the focus to an element with `autofocus`, and the router has scrolled, which Nuxt does one frame after a page
 * stands there.
 *
 * @param callback - What waits for it.
 */
export function afterDrawing(callback: () => void): void {
  requestAnimationFrame(() => requestAnimationFrame(callback))
}
