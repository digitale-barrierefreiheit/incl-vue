/**
 * Tests where a page lies in the app.
 *
 * @module
 */
import { expect, test } from 'vitest'
import { findStepsAbove } from '../places.ts'

test('leads from the overview over the area to a page in it', () => {
  expect(findStepsAbove('/buecherei/pruefungen/website')).toEqual([
    { text: 'Übersicht', to: '/buecherei' },
    { text: 'Prüfungen', to: '/buecherei/pruefungen' },
  ])
})

test('finds the area of an address that ends with a slash', () => {
  expect(findStepsAbove('/buecherei/vorlagen/formular/')).toEqual([
    { text: 'Übersicht', to: '/buecherei' },
    { text: 'Vorlagen', to: '/buecherei/vorlagen' },
  ])
})

test('leads to the components from one of their pages', () => {
  expect(findStepsAbove('/musikschule/komponenten/felder')).toEqual([
    { text: 'Übersicht', to: '/musikschule' },
    { text: 'Komponenten', to: '/musikschule/komponenten' },
  ])
})

test('leads from a page of the account to the account', () => {
  expect(findStepsAbove('/konto/passwort')).toEqual([{ text: 'Mein Konto', to: '/konto' }])
})

test.each(['/buecherei', '/buecherei/', '/buecherei/pruefungen', '/konto', '/hilfe', '/'])(
  'leads nowhere from %s, which stands at the top',
  (path) => {
    expect(findStepsAbove(path)).toEqual([])
  },
)
