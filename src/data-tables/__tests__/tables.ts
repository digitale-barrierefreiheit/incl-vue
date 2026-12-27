/**
 * Data tables as apps write them, for the tests.
 *
 * @module
 */
import type { DOMWrapper, VueWrapper } from '@vue/test-utils'
import { vi } from 'vitest'
import { ref, type Ref } from 'vue'
import { mountExample } from '../../__tests__/examples.ts'
import type { DbfDataTableRecord } from '../contents.ts'
import { COLUMNS, CRITERIA, NOUNS } from './criteria.ts'

/**
 * Table of the manual, with the filters and the action of its first picture.
 */
export const SAMPLE = `
  <DbfDataTable
    v-model:order="order"
    v-model:chosen="chosen"
    caption="Erfolgskriterien der WCAG 2.2"
    :nouns="{ one: 'Kriterium', many: 'Kriterien' }"
    none-found="Kein Kriterium passt zu deinen Filtern."
    none-chosen="Wähle mindestens ein Kriterium aus."
    :columns="columns"
    :records="criteria"
    :total="86"
    all-to="/kriterien"
    :actions="[{ name: 'print', label: 'Prüfliste drucken' }]"
    @filter="loadCriteria"
    @action="printChecklist">
    <template #filters>
      <DbfTextField v-model="words" label="Name oder Nummer" name="suche" :size="20" />
      <DbfCheckboxGroup v-model="levels" legend="Stufe" name="stufe">
        <DbfToggleButton value="a">A</DbfToggleButton>
        <DbfToggleButton value="aa">AA</DbfToggleButton>
        <DbfToggleButton value="aaa">AAA</DbfToggleButton>
      </DbfCheckboxGroup>
    </template>
  </DbfDataTable>`

/**
 * Creates what the app of the sample knows.
 *
 * @param criteria - Records that the table shows.
 * @returns The state of the app.
 */
export function createSampleState(criteria: DbfDataTableRecord[] = CRITERIA) {
  return {
    order: ref('stufe-aufsteigend'),
    chosen: ref<string[]>([]),
    columns: COLUMNS,
    criteria: ref(criteria),
    words: ref('Fokus'),
    levels: ref<string[]>([]),
    loadCriteria: vi.fn(),
    printChecklist: vi.fn(),
  }
}

/**
 * State of an app with a table, as a test can change it.
 */
export interface TableState {
  /** Order of the rows. */
  order: Ref<string>
  /** Ids of the chosen rows. */
  chosen: Ref<string[] | undefined>
  /** Props of the table. */
  table: Ref<Record<string, unknown>>
  /** Called when people filter. */
  filter: () => void
  /** Called with the name of an action. */
  act: (name: string) => void
}

/**
 * Creates what an app with a table of criteria knows.
 *
 * @param table - Props of the table that differ from those of a table with a single action.
 * @returns The state of the app.
 */
export function createTableState(table: Record<string, unknown> = {}): TableState {
  return {
    order: ref('stufe-aufsteigend'),
    chosen: ref<string[]>(),
    table: ref({
      caption: 'Erfolgskriterien der WCAG 2.2',
      nouns: NOUNS,
      columns: COLUMNS,
      records: CRITERIA,
      noneFound: 'Kein Kriterium passt zu deinen Filtern.',
      noneChosen: 'Wähle mindestens ein Kriterium aus.',
      actions: [{ name: 'print', label: 'Prüfliste drucken' }],
      ...table,
    }),
    filter: vi.fn<() => void>(),
    act: vi.fn<(name: string) => void>(),
  }
}

/**
 * Writes a table for an app with the state of `createTableState()`.
 *
 * @param slots - Slots of the table.
 * @returns The template.
 */
export function writeTable(slots = ''): string {
  return `
    <DbfDataTable
      v-bind="table"
      v-model:order="order"
      v-model:chosen="chosen"
      @filter="filter"
      @action="act">${slots}</DbfDataTable>`
}

/**
 * Shows a table on a page.
 *
 * @param state - State of the app.
 * @param slots - Slots of the table.
 * @returns The page.
 */
export function mountTable(state: TableState, slots?: string): VueWrapper {
  return mountExample(writeTable(slots), { ...state })
}

/**
 * Reads the numbers of the criteria from the first row to the last.
 *
 * @param page - Page with the table.
 * @returns The first word of every name.
 */
export function readRows(page: VueWrapper): string[] {
  return page.findAll('tbody th').map((name) => name.text().split(' ')[0]!)
}

/**
 * Finds a button by its words.
 *
 * @param page - Page with the table.
 * @param words - Words on the button.
 * @returns The button.
 */
export function findButton(page: VueWrapper, words: string): DOMWrapper<HTMLButtonElement> {
  return page.findAll('button').find((button) => button.text() === words)!
}

/**
 * Finds the checkbox of a row.
 *
 * @param page - Page with the table.
 * @param id - Id of the record in the row.
 * @returns The checkbox.
 */
export function findRowCheckbox(page: VueWrapper, id: string): DOMWrapper<HTMLInputElement> {
  return page.find<HTMLInputElement>(`.data-table-choice input[value="${id}"]`)
}
