/**
 * Tests which organisation an address names and what Kim may do there.
 *
 * @module
 */
import { expect, test } from 'vitest'
import { findOrganisation, mayWrite, ORGANISATIONS } from '../organisations.ts'

test('finds an organisation by its name in the address', () => {
  expect(findOrganisation('musikschule')?.name).toBe('Musikschule Musterstadt')
})

test.each(['konto', '', undefined, ['buecherei']])('finds none for %j', (slug) => {
  expect(findOrganisation(slug)).toBeUndefined()
})

test('lets Kim write wherever the role allows more than reading', () => {
  expect(ORGANISATIONS.filter(mayWrite).map(({ slug }) => slug)).toEqual([
    'buecherei',
    'volkshochschule',
  ])
})

test('lists the organisation first that Kim has opened last', () => {
  expect(ORGANISATIONS[0]!.slug).toBe('buecherei')
})
