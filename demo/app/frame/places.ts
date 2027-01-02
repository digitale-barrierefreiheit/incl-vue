/**
 * Places in the app: its areas, and the way from the overview down to a page.
 *
 * @module
 */

/**
 * Area of the app inside an organisation.
 */
export interface Area {
  /** Name that people read. */
  name: string
  /** Address behind that of the organisation. */
  path: string
  /** Name of its symbol. */
  icon: string
}

/**
 * Page above another one.
 */
export interface Step {
  /** Name of the page. */
  text: string
  /** Address of the page. */
  to: string
}

/**
 * All areas in their order.
 */
export const AREAS: Area[] = [
  { name: 'Übersicht', path: '', icon: 'overview' },
  { name: 'Prüfungen', path: '/pruefungen', icon: 'inspection' },
  { name: 'Mängel', path: '/maengel', icon: 'defect' },
  { name: 'Berichte', path: '/berichte', icon: 'report' },
  { name: 'Vorlagen', path: '/vorlagen', icon: 'template' },
  { name: 'Einstellungen', path: '/einstellungen', icon: 'settings' },
]

/**
 * Names of the pages that have further pages below them, by the last part of their address.
 */
const NAMES = new Map([
  ...AREAS.map(({ path, name }): [string, string] => [path.slice(1), name]),
  ['komponenten', 'Komponenten'],
])

/**
 * Finds the pages above a page, from the top down.
 *
 * @param path - Address of the page.
 * @returns The pages, none for one that stands at the top itself.
 */
export function findStepsAbove(path: string): Step[] {
  const [first, second, third] = path.split('/').filter(Boolean)
  if (first === 'konto') return second ? [{ text: 'Mein Konto', to: '/konto' }] : []
  if (!second || !third) return []
  return [
    { text: NAMES.get('')!, to: `/${first}` },
    { text: NAMES.get(second)!, to: `/${first}/${second}` },
  ]
}
