/**
 * Controls that show only a symbol, and their names. Behind the symbol stands the name as hidden text, and nothing
 * else.
 *
 * @module
 */

/**
 * Reads the name of a control that shows only a symbol.
 *
 * @param symbol - The control.
 * @returns The name, as screen readers know it too.
 */
export function nameOf(symbol: Element): string {
  return symbol.textContent.trim()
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
  const name = control?.querySelector('.icon + .visually-hidden')?.textContent.trim()
  return name && nameOf(control!) === name ? control : null
}
