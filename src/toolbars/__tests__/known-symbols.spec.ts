/**
 * Checks that the symbols that may stand alone in a toolbar are those of the manual.
 *
 * @module
 */
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { KNOWN_SYMBOLS } from '../known-symbols.ts'

it('are the symbols for editing texts, searching and printing', () => {
  const page = readFileSync('../design-system/docs/marke/symbole.md', 'utf8')
  const [, group = ''] = /^### Texte bearbeiten\n(.*?)^### /ms.exec(page) ?? []
  const symbols = Array.from(group.matchAll(/<br>`icon-([\w-]+)`/g), ([, name]) => name)
  expect(symbols).toHaveLength(8)
  expect([...KNOWN_SYMBOLS].toSorted()).toEqual([...symbols, 'search', 'print'].toSorted())
})
