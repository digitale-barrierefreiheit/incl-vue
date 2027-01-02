/**
 * What the invented app asks of a new password, and passwords that it suggests.
 *
 * @module
 */
import type { DbfPasswordRule } from '@digitale-barrierefreiheit/vue'

/**
 * Least number of characters in a password.
 */
const LEAST_CHARACTERS = 15

/**
 * Number of words in a suggestion.
 */
const WORD_COUNT = 5

/**
 * Words for suggestions. They are far too few for real passwords.
 */
const WORDS =
  'Ampel Anker Ballon Birne Brief Eimer Feder Fenster Garten Glocke Kiste Laterne Mantel Nadel Regen Wolke'.split(
    ' ',
  )

/**
 * Rules for a new password.
 */
export const PASSWORD_RULES: DbfPasswordRule[] = [
  {
    text: `mindestens ${LEAST_CHARACTERS} Zeichen`,
    least: LEAST_CHARACTERS,
    count: (password) => [...password].length,
  },
]

/**
 * Suggests a password that people can remember.
 *
 * @returns Words that chance has chosen, with spaces between them, as the sentence of the field about them says.
 */
export function suggestPassword(): string {
  const numbers = crypto.getRandomValues(new Uint32Array(WORD_COUNT))
  return Array.from(numbers, (number) => WORDS[number % WORDS.length]).join(' ')
}

/**
 * Checks a new password.
 *
 * @param password - What people have typed.
 * @returns The error, if there is one.
 */
export function findPasswordError(password: string): string | undefined {
  if (!password) return 'Gib ein neues Passwort ein.'
  const isMet = PASSWORD_RULES.every(({ count, least = 1 }) => count(password) >= least)
  return isMet ? undefined : `Nimm ein Passwort mit mindestens ${LEAST_CHARACTERS} Zeichen.`
}
