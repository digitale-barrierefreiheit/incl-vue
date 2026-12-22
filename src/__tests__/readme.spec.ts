/**
 * Checks that the introduction for the developers of apps keeps up with the library.
 *
 * @module
 */
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import * as publicComponents from '../components.ts'

it.each(Object.keys(publicComponents))('README.md says what %s is for', (name) => {
  expect(readFileSync('README.md', 'utf8')).toMatch(new RegExp(`^\\|.*\`${name}\`.*\\|`, 'm'))
})
