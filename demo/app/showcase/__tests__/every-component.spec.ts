/**
 * Makes sure that the demo shows everything that the library has, and that it leads to pages that the manual has.
 *
 * @module
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { TOPICS } from '../topics.ts'

/**
 * Component on a page of the demo.
 */
interface Entry {
  /** Name of the component. */
  name: string
  /** Name of its page in the manual. */
  page: string
}

/**
 * Folder with the code of the demo.
 */
const APP = join(import.meta.dirname, '../..')

/**
 * Folder with the pages about all components.
 */
const SHOWCASE = join(APP, 'pages/[organisation]/komponenten')

/**
 * List of all public components.
 */
const COMPONENTS = join(import.meta.dirname, '../../../../src/components.ts')

/**
 * Folder with the pages of the manual about all components.
 */
const MANUAL = join(import.meta.dirname, '../../../../../design-system/docs/komponenten')

/**
 * Entry of a component on a page, with the name of its page in the manual if that is another one.
 */
const ENTRY = /<ShowcaseEntry name="([^"]+)"(?: page="([^"]+)")?/g

/**
 * Templates of the demo, all in one text.
 */
const code = readdirSync(APP, { recursive: true, encoding: 'utf8' })
  .filter((path) => path.endsWith('.vue'))
  .map((path) => readFileSync(join(APP, path), 'utf8'))
  .join('\n')

/**
 * Reads the entries on a page about components.
 *
 * @param path - Name of the page in the address.
 * @returns The components in their order.
 */
function readEntries(path: string): Entry[] {
  const page = readFileSync(join(SHOWCASE, `${path}.vue`), 'utf8')
  return [...page.matchAll(ENTRY)].map(([, name = '', manualPage]) => ({
    name,
    page: manualPage ?? name.toLowerCase().replaceAll(' ', '-'),
  }))
}

test('shows every component of the library', () => {
  const shown = new Set([...code.matchAll(/<(Dbf\w+)/g)].map(([, name]) => name))
  const components = [...readFileSync(COMPONENTS, 'utf8').matchAll(/ as (Dbf\w+)/g)]
  expect(components.length).toBeGreaterThan(0)
  expect(components.map(([, name]) => name).filter((name) => !shown.has(name))).toEqual([])
})

test.each(TOPICS)('has every component of „$title“ on its page', ({ path, components: names }) => {
  expect(readEntries(path).map(({ name }) => name)).toEqual(names)
})

test.each(TOPICS.flatMap(({ path }) => readEntries(path)))(
  'finds the page about $name in the manual',
  ({ page }) => {
    expect(existsSync(join(MANUAL, `${page}.md`))).toBe(true)
  },
)
