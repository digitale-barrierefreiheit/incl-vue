/**
 * Checks which passwords come back after suggestions have replaced them.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { goBack, remember, type PasswordState } from '../replaced-passwords.ts'

/**
 * Creates a password as it stands in the field.
 *
 * @param password - The password.
 * @returns A suggestion that everyone can read.
 */
function suggestion(password: string): PasswordState {
  return { password, isShown: true, isSuggested: true }
}

/**
 * Password that people have thought of themselves.
 */
const OWN: PasswordState = { password: 'Mein Wort', isShown: false, isSuggested: false }

describe('remember', () => {
  it('keeps every password that something else replaces', () => {
    expect(remember(remember([], OWN), suggestion('Regen'))).toEqual([OWN, suggestion('Regen')])
  })

  it('leaves out an empty field', () => {
    expect(remember([OWN], suggestion(''))).toEqual([OWN])
  })
})

describe('goBack', () => {
  it('goes one step further back with every press, until the newest one stands there again', () => {
    let replaced = [OWN, suggestion('Regen'), suggestion('Tasse')]
    let current = suggestion('Wolke')
    const seen = Array.from({ length: 5 }, () => {
      ;({ previous: current, replaced } = goBack(replaced, current))
      return current.password
    })
    expect(seen).toEqual(['Tasse', 'Regen', 'Mein Wort', 'Wolke', 'Tasse'])
  })

  it('brings back the last one into an empty field, and keeps it', () => {
    expect(goBack([OWN], suggestion(''))).toEqual({ previous: OWN, replaced: [OWN] })
  })
})
