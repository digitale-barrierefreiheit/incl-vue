/**
 * Checks what an app can import from the library.
 *
 * @module
 */
import { expect, it } from 'vitest'
import * as publicComponents from '../components.ts'
import * as library from '../index.ts'

it('offers its components, the plugin and what apps need beside them', () => {
  const names = Object.keys(library).filter((name) => !(name in publicComponents))
  expect(names.toSorted()).toEqual(['LINK_COMPONENT', 'dbfComponents', 'goToField', 'useTooltips'])
})
