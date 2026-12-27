/**
 * Checks how components count with the nouns of an app.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { countNouns } from '../nouns.ts'

/**
 * What languages are called.
 */
const LANGUAGES = { one: 'Sprache', many: 'Sprachen' }

describe('countNouns', () => {
  it.each([
    [29, '29 Sprachen'],
    [1, '1 Sprache'],
    [0, '0 Sprachen'],
  ])('finds the noun that fits %i', (count, words) => {
    expect(countNouns(count, LANGUAGES)).toBe(words)
  })
})
