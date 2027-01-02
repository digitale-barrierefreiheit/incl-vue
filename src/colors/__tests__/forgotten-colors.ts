/**
 * The colors of a page and of the browser between two tests.
 *
 * @module
 */

/**
 * Reads which colors people have chosen for the page.
 *
 * @returns Attributes of the root element, which the CSS of the design system knows.
 */
export function readPageColors(): Record<string, string | undefined> {
  return { ...document.documentElement.dataset }
}

/**
 * Forgets everything that people have chosen. Every switch learns of it as after the way back to the page.
 */
export function forgetColors(): void {
  localStorage.clear()
  delete document.documentElement.dataset.dbfColorScheme
  delete document.documentElement.dataset.dbfContrast
  window.dispatchEvent(new Event('pageshow'))
}
