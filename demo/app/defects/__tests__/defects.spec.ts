/**
 * Tests which defects people see, and in which order.
 *
 * @module
 */
import { expect, test } from 'vitest'
import { INSPECTIONS } from '../../inspections/inspections.ts'
import { CRITERIA } from '../criteria.ts'
import {
  applyChanges,
  countDefects,
  DEFECTS,
  findDefects,
  NO_CHANGES,
  sortDefects,
  type Defect,
} from '../defects.ts'

/**
 * All defects of the library.
 */
const LIBRARY = DEFECTS.buecherei!

/**
 * Filters that leave out nothing.
 */
const NO_FILTERS = { words: '', severities: [] }

/**
 * Lists the addresses of defects.
 *
 * @param defects - Defects.
 * @returns Their names in the address.
 */
function slugsOf(defects: Defect[]): string[] {
  return defects.map(({ slug }) => slug)
}

test.each(Object.entries(DEFECTS))(
  'names an inspection and a criterion that exist for %s',
  (organisation, defects) => {
    const inspections = INSPECTIONS[organisation]!.map(({ slug }) => slug)
    const criteria = CRITERIA.map(({ value }) => value)
    for (const { inspection, criterion } of defects) {
      expect(inspections).toContain(inspection)
      expect(criteria).toContain(criterion)
    }
  },
)

test('leaves out what is deleted and begins with what is new', () => {
  const added = [{ ...LIBRARY[0]!, slug: 'neu' }]
  const known = slugsOf(applyChanges(LIBRARY, { ...NO_CHANGES, added, deletedSlugs: ['video'] }))
  expect(known).toHaveLength(LIBRARY.length)
  expect(known[0]).toBe('neu')
  expect(known).not.toContain('video')
  expect(applyChanges(LIBRARY, NO_CHANGES)).toEqual(LIBRARY)
})

test('finds defects by words and by how severe they are', () => {
  expect(slugsOf(findDefects(LIBRARY, { ...NO_FILTERS, words: 'UNTERTITEL' }))).toEqual(['video'])
  expect(slugsOf(findDefects(LIBRARY, { ...NO_FILTERS, words: '1.4.1' }))).toEqual(['rote-felder'])
  const severe = findDefects(LIBRARY, { ...NO_FILTERS, severities: ['Hoch'] })
  expect(new Set(severe.map(({ severity }) => severity))).toEqual(new Set(['Hoch']))
  expect(findDefects(LIBRARY, NO_FILTERS)).toEqual(LIBRARY)
})

test.each([
  ['name-aufsteigend', 'app-nur-hochformat', 'video'],
  ['schwere-aufsteigend', 'grauer-text', 'rote-felder'],
  ['kriterium-aufsteigend', 'oeffnungszeiten', 'verlaengert'],
  ['gefunden-absteigend', 'rote-felder', 'menue'],
])('puts %s first and last what belongs there', (order, first, last) => {
  const sorted = slugsOf(sortDefects(LIBRARY, order))
  expect([sorted[0], sorted.at(-1)]).toEqual([first, last])
})

test.each([
  [1, '1 Mangel'],
  [7, '7\u00A0Mängel'],
  [0, '0\u00A0Mängel'],
])('counts %i in German', (count, words) => {
  expect(countDefects(count)).toBe(words)
})
