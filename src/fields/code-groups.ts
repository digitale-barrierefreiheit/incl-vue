/**
 * Code of digits, which stands in groups as in the letter or the message from which people copy it.
 *
 * @module
 */

/**
 * What people write between two groups: spaces, periods, slashes and all kinds of dashes.
 */
const SEPARATORS = /[\s./\u2010-\u2015-]/g

/**
 * Tells whether a text holds nothing but digits and what people write between groups.
 *
 * @param text - Text in the field.
 * @returns Whether the text is a code of digits, or the beginning of one.
 */
export function isCodeOfDigits(text: string): boolean {
  return /^\d*$/.test(readCode(text))
}

/**
 * Reads the code itself, however people have written it.
 *
 * @param text - Text in the field.
 * @returns The text without anything between its groups.
 */
export function readCode(text: string): string {
  return text.replace(SEPARATORS, '')
}

/**
 * Writes a code in groups. A text with letters or other signs stays as it is, because nothing that people have written
 * may get lost.
 *
 * @param text - Text in the field.
 * @param groupSize - Number of digits in a group.
 * @returns The code with a space before every new group.
 */
export function showGroups(text: string, groupSize: number): string {
  if (!isCodeOfDigits(text)) return text
  const fullGroup = new RegExp(`\\d{${groupSize}}(?=\\d)`, 'g')
  return readCode(text).replace(fullGroup, '$& ')
}

/**
 * Counts the characters of a complete code, which say how wide its field is.
 *
 * @param digits - Number of digits in the code.
 * @param groupSize - Number of digits in a group.
 * @returns The number of digits and of spaces between the groups.
 */
export function countCharacters(digits: number, groupSize: number): number {
  return digits + Math.ceil(digits / groupSize) - 1
}
