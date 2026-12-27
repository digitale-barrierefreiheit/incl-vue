/**
 * Checks in which order a data table shows its records.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import type { DbfDataTableRecord } from '../contents.ts'
import { sortRecords } from '../record-sorting.ts'
import { readOrder } from '../sort-order.ts'
import { COLUMNS, CRITERIA } from './criteria.ts'

/**
 * Columns of a table of trees.
 */
const PLANT_COLUMNS = ['name', 'gepflanzt', 'hoehe'].map((key) => ({ key, label: key }))

/**
 * Trees, some of them without a date or a height.
 */
const PLANTS: DbfDataTableRecord[] = [
  { id: '1', name: 'Zeder', gepflanzt: '2024-11-05', hoehe: 9 },
  { id: '2', name: 'Ölbaum', gepflanzt: '', hoehe: 10 },
  { id: '3', name: 'Ahorn', gepflanzt: '2023-02-28' },
  { id: '4', name: 'Öhrchen', gepflanzt: '2024-02-14', hoehe: -3 },
  { id: '5', name: 'Ähre', gepflanzt: '2024-02-05', hoehe: 100 },
  { id: '6', name: 'Obst', gepflanzt: '1998-12-01', hoehe: 9 },
]

/**
 * Sorts the trees.
 *
 * @param order - Order as the address names it.
 * @returns Their names from the first row to the last.
 */
function sortPlants(order: string): unknown[] {
  return sortRecords(PLANTS, readOrder(order, PLANT_COLUMNS)!).map(({ name }) => name)
}

describe('sortRecords', () => {
  it('follows the German alphabet', () => {
    const names = ['Ahorn', 'Ähre', 'Obst', 'Öhrchen', 'Ölbaum', 'Zeder']
    expect(sortPlants('name-aufsteigend')).toEqual(names)
    expect(sortPlants('name-absteigend')).toEqual(names.toReversed())
  })

  it('sorts numbers by their value and lets equal ones stand as the app has given them', () => {
    expect(sortPlants('hoehe-aufsteigend').slice(0, 5)).toEqual([
      'Öhrchen',
      'Zeder',
      'Obst',
      'Ölbaum',
      'Ähre',
    ])
    expect(sortPlants('hoehe-absteigend').slice(0, 5)).toEqual([
      'Ähre',
      'Ölbaum',
      'Zeder',
      'Obst',
      'Öhrchen',
    ])
  })

  it('puts records without a value last in both directions', () => {
    expect(sortPlants('hoehe-aufsteigend').at(-1)).toBe('Ahorn')
    expect(sortPlants('hoehe-absteigend').at(-1)).toBe('Ahorn')
    expect(sortPlants('gepflanzt-aufsteigend').at(-1)).toBe('Ölbaum')
    expect(sortPlants('gepflanzt-absteigend').at(-1)).toBe('Ölbaum')
  })

  it('sorts dates that are written with the year first', () => {
    const names = ['Obst', 'Ahorn', 'Ähre', 'Öhrchen', 'Zeder']
    expect(sortPlants('gepflanzt-aufsteigend').slice(0, 5)).toEqual(names)
    expect(sortPlants('gepflanzt-absteigend').slice(0, 5)).toEqual(names.toReversed())
  })

  it('sorts numbers inside of words by their value', () => {
    const order = readOrder('kriterium-aufsteigend', COLUMNS)!
    const numbers = sortRecords(CRITERIA, order).map(({ id }) => id)
    expect(numbers).toEqual(['1.4.13', '2.4.3', '2.4.7', '2.4.11', '2.4.12', '2.4.13', '3.2.1'])
  })

  it('compares a number with a word', () => {
    const mixed = [
      { id: '1', wert: 'viele' },
      { id: '2', wert: 12 },
      { id: '3', wert: '7' },
      { id: '4', wert: 0 },
    ]
    const order = readOrder('wert-aufsteigend', [{ key: 'wert', label: 'Wert' }])!
    expect(sortRecords(mixed, order).map(({ wert }) => wert)).toEqual([0, '7', 12, 'viele'])
  })

  it('leaves the records of the app as they are', () => {
    const records = [...CRITERIA]
    sortRecords(records, readOrder('kriterium-absteigend', COLUMNS)!)
    expect(records).toEqual(CRITERIA)
  })
})
