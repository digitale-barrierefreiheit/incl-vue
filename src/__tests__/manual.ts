/**
 * Reads the manual of the design system, which specifies the interface of every component.
 *
 * @module
 */
import { globSync, readFileSync } from 'node:fs'

/**
 * Pages of the components.
 */
const PAGES = '../design-system/docs/komponenten/*.md'

/**
 * Section of a page about Vue and Nuxt, up to the next section.
 */
const VUE_SECTION = /^## Schnittstelle: Vue und Nuxt\n(.*?)^## /ms

/**
 * Name of a component in a heading, or a sample that declares its props, models, events and slots.
 */
const NAME_OR_SAMPLE = /^### `(Dbf\w+)`|^```ts\n(.*?)^```/gms

/**
 * Line that names the component to which the following lines of a sample belong.
 */
const COMPONENT_LINE = /^\/\/ (?=Dbf)/m

/**
 * Reads the section of a page about Vue and Nuxt.
 *
 * @param page - Path of the page.
 * @returns The section without its heading, or an empty text for a page without one.
 */
function readVueSection(page: string): string {
  return VUE_SECTION.exec(readFileSync(page, 'utf8'))?.[1] ?? ''
}

/**
 * Reads how the manual declares the interface of every component.
 *
 * @returns Scripts with the declarations by the name of their component.
 */
export function readSpecifications(): Map<string, string> {
  const sections = globSync(PAGES).map(readVueSection).join('')
  const samples = Array.from(sections.matchAll(NAME_OR_SAMPLE), ([, name, sample]) =>
    name ? `// ${name}\n` : sample,
  )
  const scripts = samples.join('').split(COMPONENT_LINE).slice(1)
  return new Map(
    scripts.map((script) => {
      const [name = '', ...declarations] = script.split('\n')
      return [name, declarations.join('\n')]
    }),
  )
}
