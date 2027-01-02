/**
 * Tests the addresses for the entries that people make.
 *
 * @module
 */
import { expect, test } from 'vitest'
import { nameAddress } from '../name-address.ts'

test.each([
  ['Website zum Ferienprogramm', 'website-zum-ferienprogramm'],
  ['Öffnungszeiten & Preise', 'oeffnungszeiten-preise'],
  ['  Straßenfest  ', 'strassenfest'],
  ['?!', 'eintrag'],
])('makes an address of %j', (name, address) => {
  expect(nameAddress(name, [])).toBe(address)
})

test('gives every entry an address of its own', () => {
  expect(nameAddress('Katalog', ['katalog', 'katalog-2'])).toBe('katalog-3')
})
