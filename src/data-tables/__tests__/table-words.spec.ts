/**
 * Checks the words that a data table builds from the nouns of its records.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import {
  describeChoice,
  describeRecords,
  nameActions,
  nameAllRecords,
  nameChoiceOfAll,
} from '../table-words.ts'
import { NOUNS } from './criteria.ts'

/**
 * What files are called.
 */
const FILES = { one: 'Datei', many: 'Dateien' }

describe('describeRecords', () => {
  it('says how many records there are', () => {
    expect(describeRecords({ found: 86, total: 86 }, NOUNS)).toBe('86 Kriterien')
    expect(describeRecords({ found: 86 }, NOUNS)).toBe('86 Kriterien')
    expect(describeRecords({ found: 1 }, NOUNS)).toBe('1 Kriterium')
    expect(describeRecords({ found: 0 }, NOUNS)).toBe('0 Kriterien')
  })

  it('says how many of them fit the filters', () => {
    expect(describeRecords({ found: 7, total: 86 }, NOUNS)).toBe('7 von 86 Kriterien')
    expect(describeRecords({ found: 1, total: 86 }, NOUNS)).toBe('1 von 86 Kriterien')
    expect(describeRecords({ found: 0, total: 1 }, NOUNS)).toBe('0 von 1 Kriterium')
  })

  it('names the page if there are several', () => {
    expect(describeRecords({ found: 240, total: 240, page: 1, pages: 5 }, FILES)).toBe(
      '240 Dateien, Seite 1 von 5',
    )
    expect(describeRecords({ found: 60, total: 240, page: 1, pages: 2 }, FILES)).toBe(
      '60 von 240 Dateien, Seite 1 von 2',
    )
    expect(describeRecords({ found: 7, total: 240, page: 1, pages: 1 }, FILES)).toBe(
      '7 von 240 Dateien',
    )
  })
})

describe('nameAllRecords', () => {
  it('names the link that shows all records again', () => {
    expect(nameAllRecords(86, NOUNS)).toBe('Alle 86 Kriterien zeigen')
  })
})

describe('nameChoiceOfAll', () => {
  it('names the checkbox above the rows', () => {
    expect(nameChoiceOfAll(7, false)).toBe('Alle 7 auswählen')
    expect(nameChoiceOfAll(50, true)).toBe('Alle 50 auf dieser Seite auswählen')
  })
})

describe('describeChoice', () => {
  it('says how many rows are chosen', () => {
    expect(describeChoice(0, NOUNS)).toBe('Nichts ausgewählt')
    expect(describeChoice(1, NOUNS)).toBe('1 Kriterium ausgewählt')
    expect(describeChoice(2, NOUNS)).toBe('2 Kriterien ausgewählt')
  })
})

describe('nameActions', () => {
  it('names the toolbar', () => {
    expect(nameActions(FILES)).toBe('Aktionen für ausgewählte Dateien')
  })
})
