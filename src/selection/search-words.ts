/**
 * Compares the words that people write into a search with the names of an option.
 *
 * @module
 */
import type { DbfSelectionOption } from './option.ts'

/**
 * Letters that people write in the place of others, for example without a German keyboard.
 */
const SPELLED_LETTERS: Record<string, string> = { ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' }

/**
 * Takes the marks from all letters, such as the accent from an é.
 *
 * @param text - Words in small letters.
 * @returns The words with their letters alone.
 */
function removeMarks(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '')
}

/**
 * Writes words in the two ways in which people may write them.
 *
 * @param text - Words with umlauts and accents.
 * @returns The words without any marks, such as „danisch“, and with letters for the umlauts, such as „daenisch“.
 */
function spell(text: string): [withoutMarks: string, withLetters: string] {
  const words = text.toLowerCase()
  const spelledWords = words.replace(/[äöüß]/g, (letter) => SPELLED_LETTERS[letter]!)
  return [removeMarks(words), removeMarks(spelledWords)]
}

/**
 * Tells whether an option fits what people write: „dän“, „dan“ and „daen“ all find „Dänisch“.
 *
 * @param option - Option of the list.
 * @param words - Words of the search.
 * @returns Whether the words stand somewhere in one of its names.
 */
export function fitsWords({ label, synonyms = [] }: DbfSelectionOption, words: string): boolean {
  const [names, spelledNames] = spell([label, ...synonyms].join(' '))
  const [searched, spelledSearched] = spell(words)
  return names.includes(searched) || spelledNames.includes(spelledSearched)
}
