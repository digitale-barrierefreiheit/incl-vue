/**
 * Checks the line above a data table that says how many records it shows.
 *
 * @module
 */
import type { VueWrapper } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { CRITERIA } from './criteria.ts'
import { createTableState, mountTable, type TableState } from './tables.ts'

/**
 * Finds the link that shows all records again.
 *
 * @param page - Page with the table.
 * @returns The link, which may be missing.
 */
function findLink(page: VueWrapper) {
  return page.find<HTMLAnchorElement>('.data-table-count a')
}

/**
 * Lets the app show all records, as after a click on the link.
 *
 * @param state - State of the app.
 */
async function showAll(state: TableState): Promise<void> {
  state.table.value = { ...state.table.value, records: CRITERIA, total: CRITERIA.length }
  await nextTick()
  await nextTick()
}

describe('RecordCount', () => {
  it.each([
    [{}, '7 Kriterien'],
    [{ total: 7 }, '7 Kriterien'],
    [{ total: 86 }, '7 von 86 Kriterien'],
    [{ total: 240, found: 60, page: 1, pages: 2 }, '60 von 240 Kriterien, Seite 1 von 2'],
  ])('counts the records of a table with %o', (table, words) => {
    const page = mountTable(createTableState(table))
    expect(page.get('.data-table-count p').text()).toBe(words)
  })

  it('leads back to all records as long as filters hide some', () => {
    const page = mountTable(createTableState({ total: 86, allTo: '/kriterien' }))
    expect(findLink(page).text()).toBe('Alle 86 Kriterien zeigen')
    expect(findLink(page).attributes('href')).toBe('/kriterien')
  })

  it.each([
    ['the table shows all of them', { total: 7, allTo: '/kriterien' }],
    ['nobody knows how many there are', { allTo: '/kriterien' }],
    ['the app has no address for them', { total: 86 }],
  ])('has no such link if %s', (_situation, table) => {
    expect(findLink(mountTable(createTableState(table))).exists()).toBe(false)
  })

  it('takes over the focus of the link when that goes away', async () => {
    const state = createTableState({ total: 86, allTo: '/kriterien' })
    const page = mountTable(state)
    findLink(page).element.focus()
    await showAll(state)
    expect(findLink(page).exists()).toBe(false)
    expect(document.activeElement).toBe(page.get('.data-table-count p').element)
  })

  it('leaves the focus where it is otherwise', async () => {
    const state = createTableState({ total: 86, allTo: '/kriterien' })
    mountTable(state)
    await showAll(state)
    expect(document.activeElement).toBe(document.body)
  })
})
