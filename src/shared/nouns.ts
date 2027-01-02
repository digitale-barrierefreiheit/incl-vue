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
 * Ends of plurals that get an „n“ after words such as „von“: „12 Dokumente“, but „von 12 Dokumenten“.
 */
const ENDS_WITHOUT_N = /(e|el|er)$/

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

/**
 * Says of how many something is a part.
 *
 * @param count - How many there are altogether.
 * @param nouns - What they are called.
 * @returns The number with „von“ and the right form of the noun, such as „von 12 Dokumenten“.
 */
export function countWhole(count: number, { one, many }: DbfNouns): string {
  const manyAfterVon = ENDS_WITHOUT_N.test(many) ? `${many}n` : many
  return `von ${countNouns(count, { one, many: manyAfterVon })}`
}
