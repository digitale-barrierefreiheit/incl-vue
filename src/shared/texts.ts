/**
 * Texts in which people write: a field with several lines or an editor.
 *
 * @module
 */

/**
 * Selector of all texts.
 */
export const TEXTS = 'textarea, [contenteditable]'

/**
 * Tells whether the focus is in a text.
 *
 * @returns Whether what people type arrives there.
 */
export function isWriting(): boolean {
  return document.activeElement?.matches(TEXTS) ?? false
}
