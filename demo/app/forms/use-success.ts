/**
 * What people have just finished.
 *
 * @module
 */
import type { Ref } from 'vue'

/**
 * Something that has worked, about which the next page tells.
 */
export interface Success {
  /** What is done, as the title in the browser begins then, such as „Prüfung angelegt“. */
  words: string
  /** The same as a sentence, such as „Die Prüfung ist angelegt.“. */
  sentence: string
  /** What else people want to know. */
  details?: string
}

/**
 * What people want to know about every entry that they make in the demo.
 */
export const LASTS_UNTIL_RELOAD = 'Alles in dieser Demo ist weg, sobald du die Seite neu lädst.'

/**
 * Remembers what people have just finished, so that the next page can say once that it has worked. A form sets it before it
 * opens that page, and `SuccessNotice` shows it there.
 *
 * @returns The success, or nothing on every other page.
 */
export function useSuccess(): Ref<Success | undefined> {
  return useState('success')
}
