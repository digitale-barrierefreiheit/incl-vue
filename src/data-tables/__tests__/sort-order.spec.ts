/**
 * Checks how a data table writes and reads the order of its rows.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { describeOrder, listOrders, nextOrder, readOrder } from '../sort-order.ts'
import { COLUMNS } from './criteria.ts'

/**
 * Columns whose keys an order could confuse.
 */
const COLORS = [
  { key: 'farbe', label: 'Farbe', sortable: true },
  { key: 'hexwert', label: 'Hexwert' },
  { key: 'kontrast', label: 'Kontrast zu Weiß', sortable: true, numeric: true },
  { key: 'kontrast-dunkel', label: 'Kontrast zu Neutral 950', sortable: true, numeric: true },
]

describe('readOrder', () => {
  it('finds the column and the direction', () => {
    expect(readOrder('stufe-aufsteigend', COLUMNS)).toEqual({
      column: COLUMNS[1],
      isDescending: false,
    })
    expect(readOrder('kontrast-dunkel-absteigend', COLORS)).toEqual({
      column: COLORS[3],
      isDescending: true,
    })
  })

  it('knows the order of a column by which people cannot sort themselves', () => {
    expect(readOrder('hexwert-aufsteigend', COLORS)?.column).toBe(COLORS[1])
  })

  it('takes nonsense from an address for no order', () => {
    const nonsense = [
      '',
      'stufe',
      'farbe-aufsteigend',
      'stufe-toString',
      '-aufsteigend',
      'Stufe-aufsteigend',
    ]
    expect(nonsense.map((order) => readOrder(order, COLUMNS))).toEqual(
      nonsense.map(() => undefined),
    )
  })
})

describe('nextOrder', () => {
  it('begins ascending and turns round with every further press', () => {
    expect(nextOrder('stufe', 'kriterium-absteigend')).toBe('stufe-aufsteigend')
    expect(nextOrder('stufe', 'stufe-aufsteigend')).toBe('stufe-absteigend')
    expect(nextOrder('stufe', 'stufe-absteigend')).toBe('stufe-aufsteigend')
  })

  it('does not confuse a column with one whose key begins in the same way', () => {
    expect(nextOrder('kontrast', 'kontrast-dunkel-aufsteigend')).toBe('kontrast-aufsteigend')
  })
})

describe('listOrders', () => {
  it('lists both directions of every column by which people can sort', () => {
    expect(listOrders(COLORS)).toEqual([
      { value: 'farbe-aufsteigend', label: 'Farbe, aufsteigend' },
      { value: 'farbe-absteigend', label: 'Farbe, absteigend' },
      { value: 'kontrast-aufsteigend', label: 'Kontrast zu Weiß, aufsteigend' },
      { value: 'kontrast-absteigend', label: 'Kontrast zu Weiß, absteigend' },
      { value: 'kontrast-dunkel-aufsteigend', label: 'Kontrast zu Neutral 950, aufsteigend' },
      { value: 'kontrast-dunkel-absteigend', label: 'Kontrast zu Neutral 950, absteigend' },
    ])
  })
})

describe('describeOrder', () => {
  it('names the column and the direction', () => {
    expect(describeOrder({ column: COLUMNS[1]!, isDescending: true })).toBe('Stufe, absteigend')
  })
})
