/**
 * Choices that people make for a whole website, such as light or dark mode. The browser keeps them on the device, without
 * a cookie, and never sends them anywhere.
 *
 * This module also belongs to the script for the head of every page, so it needs nothing but the browser.
 *
 * @module
 */

/**
 * Does something with what the browser keeps for this website. Somebody may have forbidden that it keeps anything: then
 * a choice holds until people leave the page.
 *
 * @param use - What to do.
 * @returns What came of it, or `undefined` if the browser keeps nothing.
 */
function withStorage<Result>(use: (storage: Storage) => Result): Result | undefined {
  try {
    return use(window.localStorage)
  } catch {
    return undefined
  }
}

/**
 * Reads a choice.
 *
 * @param key - Name under which the browser keeps it.
 * @returns The choice, or `undefined` if there is none.
 */
export function readChoice(key: string): string | undefined {
  return withStorage((storage) => storage.getItem(key)) ?? undefined
}

/**
 * Keeps a choice.
 *
 * @param key - Name under which the browser keeps it.
 * @param choice - The choice, or `undefined` if nobody has to remember anything any more.
 */
export function storeChoice(key: string, choice: string | undefined): void {
  withStorage((storage) =>
    choice === undefined ? storage.removeItem(key) : storage.setItem(key, choice),
  )
}
