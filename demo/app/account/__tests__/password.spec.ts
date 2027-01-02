/**
 * Tests of the new password.
 *
 * @module
 */
import { expect, test } from 'vitest'
import { findPasswordError, suggestPassword } from '../password.ts'

test.each([
  ['', 'Gib ein neues Passwort ein.'],
  ['zu kurz', 'Nimm ein Passwort mit mindestens 15 Zeichen.'],
  ['lang genug für alle', undefined],
])('says about %j what is wrong', (password, error) => {
  expect(findPasswordError(password)).toBe(error)
})

test('suggests five words, which meet the rules', () => {
  const password = suggestPassword()
  expect(password.split(' ')).toHaveLength(5)
  expect(findPasswordError(password)).toBeUndefined()
})
