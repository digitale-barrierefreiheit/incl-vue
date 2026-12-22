/**
 * Counts the characters of a text with a limited length.
 *
 * @module
 */

/**
 * Counts the characters that are left as people see them: a line break is one, and so is an emoji,
 * which JavaScript stores as two.
 *
 * @param text - Text that someone writes.
 * @param limit - Largest length of the text in characters.
 * @returns How many characters are left; below zero, how many are too many.
 */
export function countCharactersLeft(text: string, limit: number): number {
  return limit - [...text].length
}

/**
 * Puts the count into words.
 *
 * @param left - How many characters are left; below zero, how many are too many.
 * @returns The words below the text area.
 */
export function describeCharactersLeft(left: number): string {
  return left < 0 ? `${-left} Zeichen zu viel` : `Noch ${left} Zeichen`
}
