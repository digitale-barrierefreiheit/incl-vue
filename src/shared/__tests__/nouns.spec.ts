/**
 * Checks how components count with the nouns of an app.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { countNouns, countWhole } from '../nouns.ts'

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

describe('countWhole', () => {
  it.each([
    ['Sprachen', 'von 12 Sprachen'],
    ['Videos', 'von 12 Videos'],
    ['Dokumente', 'von 12 Dokumenten'],
    ['Mängel', 'von 12 Mängeln'],
    ['Mitglieder', 'von 12 Mitgliedern'],
  ])('lets „%s“ end as German grammar wants it after „von“', (many, words) => {
    expect(countWhole(12, { one: '', many })).toBe(words)
  })

  it('leaves a single one as it is', () => {
    expect(countWhole(1, { one: 'Dokument', many: 'Dokumente' })).toBe('von 1 Dokument')
  })
})
