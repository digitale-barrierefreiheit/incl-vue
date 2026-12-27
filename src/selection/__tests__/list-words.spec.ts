/**
 * Checks the words that a selection list builds from the words of an app for its options.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import {
  countChosenOptions,
  countFoundOptions,
  nameClosedRest,
  nameFirstOptions,
  nameRest,
  nameSearch,
  nameSkipLink,
} from '../list-words.ts'

/**
 * Words for languages.
 */
const LANGUAGES = { one: 'Sprache', many: 'Sprachen' }

describe('the words of a selection list', () => {
  it('name its parts', () => {
    expect(nameSearch(LANGUAGES)).toBe('Sprache suchen')
    expect(nameSkipLink(LANGUAGES)).toBe('Sprachen überspringen')
    expect(nameFirstOptions(LANGUAGES)).toBe('Häufige Sprachen')
    expect(nameRest(21, LANGUAGES)).toBe('21 weitere Sprachen')
  })

  it('say how many of them are chosen, and keep the number on the line of its word', () => {
    expect(countChosenOptions(29, 0, LANGUAGES)).toBe('29 Sprachen, nichts ausgewählt')
    expect(countChosenOptions(29, 2, LANGUAGES)).toBe('29 Sprachen, 2\u00A0ausgewählt')
  })

  it('say how many a search has found', () => {
    expect(countFoundOptions(2, LANGUAGES)).toBe('2 Sprachen gefunden')
    expect(countFoundOptions(1, LANGUAGES)).toBe('1 Sprache gefunden')
    expect(countFoundOptions(0, LANGUAGES)).toBe('Nichts gefunden')
  })

  it('name an answer that stays in the list although it was not found', () => {
    expect(countFoundOptions(1, LANGUAGES, 'Englisch')).toBe(
      '1 Sprache gefunden, ausgewählt ist Englisch',
    )
    expect(countFoundOptions(0, LANGUAGES, 'Englisch')).toBe(
      'Nichts gefunden, ausgewählt ist Englisch',
    )
  })

  it('say below how many rows of the closed rest are chosen, always in the same width', () => {
    expect(nameClosedRest(21, { chosen: 1, rows: 1 }, LANGUAGES)).toBe(
      '21 weitere Sprachen, 1\u00A0ausgewählt',
    )
    expect(nameClosedRest(21, { chosen: 0, rows: 1 }, LANGUAGES)).toBe(
      '21 weitere Sprachen, 0\u00A0ausgewählt',
    )
    expect(nameClosedRest(21, { chosen: 9, rows: 10 }, LANGUAGES)).toBe(
      '21 weitere Sprachen, \u20079\u00A0ausgewählt',
    )
  })

  it('leave out this number as long as no row stands below the title', () => {
    expect(nameClosedRest(21, { chosen: 0, rows: 0 }, LANGUAGES)).toBe('21 weitere Sprachen')
  })
})
