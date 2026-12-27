/**
 * Checks that a data table still knows the chosen rows after „Neu laden“ and „Zurück“.
 *
 * @module
 */
import { flushPromises } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { openServerPage } from '../../__tests__/server-pages.ts'
import { CRITERIA } from './criteria.ts'
import { createTableState, findRowCheckbox, mountTable, writeTable } from './tables.ts'

/**
 * Name of the table on the page.
 */
const CAPTION = 'Erfolgskriterien der WCAG 2.2'

/**
 * Lets the history know a choice, as after people have loaded the page again.
 *
 * @param ids - Ids of the chosen rows.
 * @param caption - Name of the table in which people have chosen them.
 */
function keepInHistory(ids: string[], caption = CAPTION): void {
  window.history.replaceState({ dbfChosenRows: { [caption]: ids } }, '')
}

/**
 * Reads the choice that the history knows.
 *
 * @returns The ids of the chosen rows.
 */
function readHistory(): string[] | undefined {
  return window.history.state?.dbfChosenRows?.[CAPTION]
}

describe('useKeptChoice', () => {
  it('notes every choice in the history', async () => {
    const page = mountTable(createTableState())
    await findRowCheckbox(page, '2.4.7').setValue(true)
    expect(readHistory()).toEqual(['2.4.7'])
    await findRowCheckbox(page, '2.4.3').setValue(true)
    expect(readHistory()).toEqual(['2.4.7', '2.4.3'])
    await findRowCheckbox(page, '2.4.7').setValue(false)
    expect(readHistory()).toEqual(['2.4.3'])
  })

  it('leaves everything else in the history that others have noted', async () => {
    const others = { position: 3, dbfChosenRows: { 'Deine Dateien': ['12'] } }
    window.history.replaceState(others, '')
    const page = mountTable(createTableState())
    await findRowCheckbox(page, '2.4.7').setValue(true)
    expect(window.history.state).toEqual({
      position: 3,
      dbfChosenRows: { 'Deine Dateien': ['12'], [CAPTION]: ['2.4.7'] },
    })
  })

  it('chooses the same rows again', async () => {
    keepInHistory(['2.4.7', '2.4.3'])
    const state = createTableState()
    const page = mountTable(state)
    await nextTick()
    expect(state.chosen.value?.toSorted()).toEqual(['2.4.3', '2.4.7'])
    expect(findRowCheckbox(page, '2.4.7').element.checked).toBe(true)
    expect(page.get('.data-table-chosen').text()).toBe('2 Kriterien ausgewählt')
  })

  it('leaves the choice of the app alone if the history knows none', async () => {
    keepInHistory(['2.4.7'], 'Deine Dateien')
    const state = createTableState()
    state.chosen.value = ['2.4.3']
    mountTable(state)
    await nextTick()
    expect(state.chosen.value).toEqual(['2.4.3'])
  })

  it('chooses no rows that the table does not have any more', async () => {
    keepInHistory(['2.4.7', '9.9.9'])
    const state = createTableState()
    mountTable(state)
    await nextTick()
    expect(state.chosen.value).toEqual(['2.4.7'])
  })

  it('waits for records that the app loads only in the browser', async () => {
    keepInHistory(['2.4.7'])
    const state = createTableState({ records: [] })
    mountTable(state)
    await nextTick()
    expect(readHistory()).toEqual(['2.4.7'])
    state.table.value = { ...state.table.value, records: CRITERIA }
    await nextTick()
    expect(state.chosen.value).toEqual(['2.4.7'])
    state.chosen.value = []
    state.table.value = { ...state.table.value, records: CRITERIA.toReversed() }
    await nextTick()
    expect(state.chosen.value).toEqual([])
  })

  it('also knows the choice after a link inside of the page', async () => {
    const page = mountTable(createTableState())
    await findRowCheckbox(page, '2.4.7').setValue(true)
    window.history.pushState(null, '', '#ende')
    window.dispatchEvent(new HashChangeEvent('hashchange'))
    await nextTick()
    expect(readHistory()).toEqual(['2.4.7'])
    window.history.replaceState(null, '', window.location.pathname)
  })

  it('adds what people have chosen before the scripts have arrived', async () => {
    keepInHistory(['2.4.7'])
    const state = createTableState()
    const { container, start } = await openServerPage(writeTable(), { ...state })
    container.querySelector<HTMLInputElement>('input[value="2.4.3"]')!.click()
    start()
    await flushPromises()
    expect(state.chosen.value).toEqual(['2.4.7', '2.4.3'])
  })
})
