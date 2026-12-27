/**
 * Words for the entries of a long list or a table, from which a component builds its texts.
 *
 * @module
 */

/**
 * What an entry is called, such as „Sprache“ and „Sprachen“.
 */
export interface DbfNouns {
  /** Word for a single entry. */
  one: string
  /** Word for several entries. */
  many: string
}

/**
 * Says how many there are of something.
 *
 * @param count - How many there are.
 * @param nouns - What they are called.
 * @returns The number with the right noun, such as „1 Sprache“ and „29 Sprachen“.
 */
export function countNouns(count: number, { one, many }: DbfNouns): string {
  return `${count} ${count === 1 ? one : many}`
}
