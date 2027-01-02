/**
 * Tests of the reports about inspections.
 *
 * @module
 */
import { expect, test } from 'vitest'
import { INSPECTIONS } from '../../inspections/inspections.ts'
import { makeReport, REPORTS } from '../reports.ts'

test.each(Object.entries(REPORTS))(
  'the reports of %s are about inspections that exist',
  (organisation, reports) => {
    const inspections = INSPECTIONS[organisation]!.map(({ slug }) => slug)
    for (const { inspection } of reports) expect(inspections).toContain(inspection)
  },
)

test('a new report begins without a summary, at an address of its own', () => {
  const [website] = INSPECTIONS.buecherei!
  expect(makeReport(website!, 7, ['katalog'])).toEqual({
    slug: 'website',
    name: 'Website der Bücherei, Zwischenstand',
    inspection: 'website',
    created: '2027-04-06',
    defectCount: 7,
    summary: '',
  })
  expect(makeReport(website!, 7, ['website', 'katalog']).slug).toBe('website-2')
})
