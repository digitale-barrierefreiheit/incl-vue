/**
 * Selection list with languages, as people see it on the page of a test.
 *
 * @module
 */
import type { VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import { mountExample } from '../../__tests__/examples.ts'
import type { DbfSelectionOption } from '../option.ts'

/**
 * Languages, of which the first two stand before the others.
 */
export const LANGUAGES: DbfSelectionOption[] = [
  { value: 'de', label: 'Deutsch' },
  { value: 'en', label: 'Englisch' },
  { value: 'da', label: 'Dänisch' },
  { value: 'fi', label: 'Finnisch' },
  { value: 'ga', label: 'Irisch', synonyms: ['Gälisch', 'Gaeilge'] },
  { value: 'hu', label: 'Ungarisch' },
]

/**
 * What a list says about itself.
 */
interface ShownList {
  /** Line above the options with their number. */
  count: string
  /** Rows that show, in their order. */
  rows: string[]
  /** Title that opens the rest; none in a box, or if there is no rest. */
  restTitle: string | undefined
  /** Names below the list; `undefined` if there is no place for them. */
  names: string[] | undefined
  /** What screen readers read out. */
  said: string
}

/**
 * Writes the template of a list of languages, which needs the state of `describeLanguages()`.
 *
 * @param attributes - Further attributes of the list, as an app writes them.
 * @returns The template.
 */
export function writeLanguages(attributes = ''): string {
  return `<DbfSelectionList
    legend="Welche Sprachen kannst du?"
    :nouns="{ one: 'Sprache', many: 'Sprachen' }"
    :options="languages"
    :first="first"
    ${attributes} />`
}

/**
 * Gives the state that the template of a list of languages uses.
 *
 * @param state - Further values and functions, or others in the place of the usual ones.
 * @returns The state, with two languages before the others.
 */
export function describeLanguages(state: Record<string, unknown> = {}): Record<string, unknown> {
  return { languages: LANGUAGES, first: 2, ...state }
}

/**
 * Shows a list of languages.
 *
 * @param attributes - Further attributes of the list, as an app writes them.
 * @param state - Further state of the app.
 * @returns The list on the page.
 */
export function mountLanguages(attributes?: string, state?: Record<string, unknown>): VueWrapper {
  return mountExample(writeLanguages(attributes), describeLanguages(state))
}

/**
 * Finds an element of the list.
 *
 * @param selector - Selector of the element.
 * @returns The first such element.
 */
export function find<Found extends HTMLElement>(selector: string): Found {
  return document.querySelector<Found>(`.selection-list ${selector}`)!
}

/**
 * Finds the checkbox or the radio button of an option.
 *
 * @param label - Name of the option.
 * @returns The control in its row.
 */
export function findControl(label: string): HTMLInputElement {
  const rows = [...document.querySelectorAll<HTMLLabelElement>('.field-choice')]
  return rows.find(({ textContent }) => textContent.trim() === label)!.control as HTMLInputElement
}

/**
 * Tells whether the CSS of the design system shows a row. jsdom knows no such rules.
 *
 * @param row - Row of the list.
 * @returns Whether the row fits the search, and in a closed rest whether it is chosen or stays there.
 */
function isShown(row: Element): boolean {
  if (row.hasAttribute('data-does-not-fit')) return false
  return !row.closest('details:not([open])') || row.matches('[data-stays], :has(> :checked)')
}

/**
 * Reads the words of elements.
 *
 * @param elements - Elements of the page.
 * @returns The words of each.
 */
function readWords(elements: Iterable<Element>): string[] {
  return Array.from(elements, ({ textContent }) => textContent.trim())
}

/**
 * Reads what a list says about itself.
 *
 * @returns Its parts as people see them.
 */
export function readList(): ShownList {
  const list = document.querySelector('.selection-list')!
  const rows = [...list.querySelectorAll('.field-choice')]
  const names = list.querySelector('.selection-list-chosen-names')
  return {
    count: list.querySelector('.selection-list-count')!.textContent,
    rows: readWords(rows.filter(isShown)),
    restTitle: list.querySelector('summary')?.textContent,
    names: names ? readWords(names.children) : undefined,
    said: list.querySelector('[role="status"]')!.textContent,
  }
}

/**
 * Chooses an option, or takes it back.
 *
 * @param label - Name of the option.
 */
export async function choose(label: string): Promise<void> {
  findControl(label).click()
  await nextTick()
}

/**
 * Presses the title of the rest.
 */
export async function pressRestTitle(): Promise<void> {
  find('summary').click()
  await nextTick()
}

/**
 * Writes into the search.
 *
 * @param words - Everything that stands there then.
 */
export async function search(words: string): Promise<void> {
  const field = find<HTMLInputElement>('.selection-list-search input')
  field.value = words
  field.dispatchEvent(new Event('input', { bubbles: true }))
  await nextTick()
}
