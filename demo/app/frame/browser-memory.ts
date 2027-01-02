/**
 * What the browser remembers for the demo. Some browsers forbid it, for example in a private window.
 *
 * @module
 */

/**
 * Name under which the browser remembers the choices for the frame.
 */
const KEY = 'demo-frame'

/**
 * Reads what the browser has remembered.
 *
 * @returns The text, or `null` if there is none or nobody may read it.
 */
export function recall(): string | null {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

/**
 * Lets the browser remember a text, if it does so at all.
 *
 * @param text - Text to remember.
 */
export function remember(text: string): void {
  try {
    localStorage.setItem(KEY, text)
  } catch {
    return
  }
}
