/**
 * Controls that show only a symbol, and their names. Behind the symbol stands the name as hidden text, and nothing
 * else shows.
 *
 * @module
 */

/**
 * Width in pixels of text that only screen readers get.
 */
const HIDDEN_WIDTH = 1

/**
 * Finds the hidden name behind a symbol. Some names are always hidden, those of the areas of an app only while people
 * want to see nothing but symbols. Their width tells.
 *
 * @param control - Control with a symbol.
 * @returns The element with the name, or `undefined` if everybody sees it.
 */
function findHiddenName(control: Element): HTMLElement | undefined {
  const namesBehindSymbols = control.querySelectorAll<HTMLElement>('.icon + *')
  return [...namesBehindSymbols].find(({ offsetWidth }) => offsetWidth === HIDDEN_WIDTH)
}

/**
 * Reads the words that an element shows or gives to screen readers now, without the space between them.
 *
 * @param element - Element on the page.
 * @returns The letters of the words.
 */
function readLetters({ innerText }: HTMLElement): string {
  return innerText.replace(/\s/g, '')
}

/**
 * Reads the name of a control that shows only a symbol.
 *
 * @param control - The control, if there is one.
 * @returns The name, as screen readers know it too, or an empty text if the control shows words.
 */
export function nameOf(control: HTMLElement | null): string {
  const name = control ? findHiddenName(control) : undefined
  return name && readLetters(name) === readLetters(control!) ? name.textContent.trim() : ''
}

/**
 * Finds the control that shows only a symbol around an element.
 *
 * @param target - What the pointer has reached or what has the focus.
 * @returns The control, or `null` if there is none or it shows words too.
 */
export function findSymbol(target: EventTarget | null): HTMLElement | null {
  if (!(target instanceof Element)) return null
  const control = target.closest<HTMLElement>('a, button, label')
  return nameOf(control) ? control : null
}
