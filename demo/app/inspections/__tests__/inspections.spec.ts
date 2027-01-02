/**
 * Tests what people learn about the inspections of an organisation.
 *
 * @module
 */
import { expect, test } from 'vitest'
import {
  describeState,
  findMatches,
  INSPECTIONS,
  findUpcoming,
  isOverdue,
  type Inspection,
} from '../inspections.ts'

/**
 * Finds an inspection of the library.
 *
 * @param slug - Its name in the address.
 * @returns The inspection.
 */
function find(slug: string): Inspection {
  return INSPECTIONS.buecherei!.find((inspection) => inspection.slug === slug)!
}

test('says that an inspection is overdue whose deadline has passed', () => {
  expect(isOverdue(find('website'))).toBe(true)
  expect(describeState(find('website'))).toEqual({ words: 'Überfällig', badge: 'warning' })
})

test('does not call a finished inspection overdue', () => {
  expect(isOverdue(find('katalog'))).toBe(false)
  expect(describeState(find('katalog'))).toEqual({ words: 'Abgeschlossen', badge: 'success' })
})

test('sets no badge behind what is usual', () => {
  expect(describeState(find('ausleihe'))).toEqual({ words: 'In Arbeit', badge: undefined })
})

test.each([
  ['', 5],
  ['  ', 5],
  ['bücherei', 1],
  ['PDF', 1],
  ['Rathaus', 0],
])('finds for %j as many inspections as fit', (words, count) => {
  expect(findMatches(INSPECTIONS.buecherei!, words)).toHaveLength(count)
})

test('lists what has to be finished next, without what is overdue or finished', () => {
  const upcoming = findUpcoming(INSPECTIONS.buecherei!.toReversed())
  expect(upcoming.map(({ slug }) => slug)).toEqual(['ausleihe', 'ausweis', 'heft'])
})
