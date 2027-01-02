/**
 * Tests how dates are written and read.
 *
 * @module
 */
import { expect, test } from 'vitest'
import { readDate, writeDate } from '../dates.ts'

test('writes a date whose day stays beside its month', () => {
  expect(writeDate('2027-04-02')).toBe('2.\u00A0April\u00A02027')
})

test.each([
  ['30.4.2027', '2027-04-30'],
  ['01.05.2027', '2027-05-01'],
  [' 2. 6. 2027 ', '2027-06-02'],
  ['29.2.2028', '2028-02-29'],
])('reads %j', (words, date) => {
  expect(readDate(words)).toBe(date)
})

test.each(['', 'morgen', '30.4.', '30.4.27', '2027-04-30', '31.4.2027', '29.2.2027', '1.13.2027'])(
  'finds no date in %j',
  (words) => {
    expect(readDate(words)).toBeUndefined()
  },
)
