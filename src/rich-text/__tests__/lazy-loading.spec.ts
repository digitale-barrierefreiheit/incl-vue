/**
 * Checks that an app loads Tiptap only once an editor stands on the page.
 *
 * @module
 */
import { readdirSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

/**
 * Folder with everything that comes later.
 */
const LATER = 'src/rich-text/editing/'

/**
 * Lists what a file imports as soon as it is loaded. Types are gone by then.
 *
 * @param path - Path of the file.
 * @returns The imported packages and files.
 */
function listImports(path: string): string[] {
  const imports = /^(?:import|export)\s(?!type\s)[^']*?from '([^']+)'/gm
  return [...readFileSync(path, 'utf8').matchAll(imports)].map(([, source]) => source!)
}

it('leaves Tiptap to the part of the editor that comes later', () => {
  const paths = readdirSync('src', { recursive: true, encoding: 'utf8' }).map(
    (path) => `src/${path}`,
  )
  const [later, first] = [true, false].map((isLater) =>
    paths
      .filter((path) => /\.(ts|vue)$/.test(path) && !path.includes('__tests__'))
      .filter((path) => path.startsWith(LATER) === isLater)
      .flatMap(listImports),
  )
  expect(later).toContain('@tiptap/core')
  expect(first).toContain('vue')
  expect(first!.filter((source) => /@tiptap|\/editing\//.test(source))).toEqual([])
})
