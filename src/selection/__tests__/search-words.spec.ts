/**
 * Checks which options the search of a selection list finds.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import type { DbfSelectionOption } from '../option.ts'
import { fitsWords } from '../search-words.ts'

/**
 * Creates an option.
 *
 * @param label - Its name.
 * @param synonyms - Further names that only the search knows.
 * @returns The option.
 */
function createOption(label: string, synonyms?: string[]): DbfSelectionOption {
  return { value: label, label, synonyms }
}

describe('fitsWords', () => {
  it.each(['dän', 'dan', 'daen', 'DÄN', 'Dänisch', 'nisch', ''])(
    'finds „Dänisch“ for „%s“',
    (words) => {
      expect(fitsWords(createOption('Dänisch'), words)).toBe(true)
    },
  )

  it.each([
    ['Straße', 'strasse'],
    ['Straße', 'STRASS'],
    ['Türkisch', 'tuerk'],
    ['Österreich', 'öst'],
    ['Café', 'cafe'],
    ['Cafe', 'Café'],
    ['Israel', 'isräl'],
  ])('takes no notice of umlauts and accents: %s for „%s“', (label, words) => {
    expect(fitsWords(createOption(label), words)).toBe(true)
  })

  it('finds an option by a name that only the search knows', () => {
    const irish = createOption('Irisch', ['Gälisch', 'Gaeilge'])
    expect(fitsWords(irish, 'gaelisch')).toBe(true)
    expect(fitsWords(irish, 'gaeil')).toBe(true)
  })

  it.each(['fin', 'dänn', 'dae n'])('does not find „Dänisch“ for „%s“', (words) => {
    expect(fitsWords(createOption('Dänisch'), words)).toBe(false)
  })
})
