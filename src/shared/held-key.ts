/**
 * Enter key that people hold, on purpose or because their hands tremble. The browser repeats it up to 30 times
 * a second.
 *
 * @module
 */
import { TEXTS } from './texts.ts'

/**
 * Tells whether people still hold the Enter key and write nothing with it: in a text, every one begins a new line.
 *
 * @param event - Key that the browser reports.
 * @returns Whether the key has already done what people wanted.
 */
export function isHeldEnter({ key, repeat, target }: KeyboardEvent): boolean {
  const isInText = target instanceof Element && target.closest(TEXTS) !== null
  return key === 'Enter' && repeat && !isInText
}

/**
 * Lets the Enter key open or close something only once, however long people hold it. Otherwise a large part of
 * the window would flicker, which can cause a seizure.
 *
 * @param event - Key that people press on a title.
 */
export function ignoreHeldEnter(event: KeyboardEvent): void {
  if (isHeldEnter(event)) event.preventDefault()
}
