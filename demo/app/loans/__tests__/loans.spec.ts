/**
 * Tests of the loans in the small app.
 *
 * @module
 */
import { expect, test } from 'vitest'
import { countThere, DEVICES, findCardError, isLate, LOANS, toLoan } from '../loans.ts'

test('tells a late loan from the others', () => {
  expect(LOANS.filter(isLate).map(({ device }) => device)).toEqual(['Bohrmaschine'])
})

test('lends only devices that the library has', () => {
  const names = DEVICES.map(({ name }) => name)
  expect(LOANS.map(({ device }) => device).filter((name) => !names.includes(name))).toEqual([])
  expect(DEVICES.every((device) => countThere(device, LOANS) >= 0)).toBe(true)
})

test('counts the devices that are still there', () => {
  expect(countThere({ name: 'Beamer', count: 2 }, LOANS)).toBe(1)
  expect(countThere({ name: 'Bohrmaschine', count: 1 }, LOANS)).toBe(0)
})

test.each([
  ['', 'Gib die Nummer ein.'],
  ['  ', 'Gib die Nummer ein.'],
  ['12', 'Die Nummer hat drei oder vier Ziffern.'],
  ['12a4', 'Die Nummer hat drei oder vier Ziffern.'],
  [' 1042 ', ''],
  ['877', ''],
])('checks the number „%s“ of a library card', (card, error) => {
  expect(findCardError(card)).toBe(error)
})

test('lends a device for four weeks', () => {
  expect(toLoan({ device: 'Beamer', card: ' 1042 ' }, '6')).toEqual({
    slug: '6',
    device: 'Beamer',
    card: '1042',
    deadline: '2027-05-04',
  })
})
