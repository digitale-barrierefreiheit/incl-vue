/**
 * Checks how people choose rows of a data table.
 *
 * @module
 */
import type { VueWrapper } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { mountExample } from '../../__tests__/examples.ts'
import { openServerPage } from '../../__tests__/server-pages.ts'
import { letBrowserReadFocusOptions } from '../../shared/__tests__/focus-options.ts'
import { CRITERIA } from './criteria.ts'
import {
  createTableState,
  findButton,
  findRowCheckbox,
  mountTable,
  writeTable,
  type TableState,
} from './tables.ts'

/**
 * Ids of all records.
 */
const ALL_IDS = CRITERIA.map(({ id }) => id)

/**
 * Finds the checkbox that chooses all rows.
 *
 * @param page - Page with the table.
 * @returns The checkbox.
 */
function findChoiceOfAll(page: VueWrapper) {
  return page.get<HTMLInputElement>('.data-table-choose-all input')
}

/**
 * Lets the app show other records.
 *
 * @param state - State of the app.
 * @param ids - Ids of the records.
 */
async function showOnly(state: TableState, ids: string[]): Promise<void> {
  const records = CRITERIA.filter(({ id }) => ids.includes(id))
  state.table.value = { ...state.table.value, records }
  await nextTick()
}

describe('useChoiceOfAll', () => {
  it('chooses the rows that people check, in the order in which they do so', async () => {
    const state = createTableState()
    const page = mountTable(state)
    await findRowCheckbox(page, '2.4.7').setValue(true)
    await findRowCheckbox(page, '2.4.3').setValue(true)
    expect(state.chosen.value).toEqual(['2.4.7', '2.4.3'])
    await findRowCheckbox(page, '2.4.7').setValue(false)
    expect(state.chosen.value).toEqual(['2.4.3'])
  })

  it('shows what the app has chosen', async () => {
    const state = createTableState()
    state.chosen.value = ['3.2.1']
    const page = mountTable(state)
    expect(findRowCheckbox(page, '3.2.1').element.checked).toBe(true)
    state.chosen.value = undefined
    await nextTick()
    expect(page.findAll(':checked:is(input)')).toHaveLength(0)
  })

  it('works without a model of the app', async () => {
    const template = writeTable().replace('v-model:chosen="chosen"', '')
    const page = mountExample(template, { ...createTableState() })
    await findRowCheckbox(page, '2.4.7').setValue(true)
    expect(findRowCheckbox(page, '2.4.7').element.checked).toBe(true)
    expect(findChoiceOfAll(page).element.indeterminate).toBe(true)
  })

  it('chooses only with a checkbox, not with a click anywhere else in the row', async () => {
    const state = createTableState()
    const page = mountTable(state)
    await page.get('tbody th').trigger('click')
    expect(state.chosen.value).toBeUndefined()
  })

  it('chooses all rows at once, and none any more with the next click', async () => {
    const state = createTableState()
    const page = mountTable(state)
    await findChoiceOfAll(page).setValue(true)
    expect(state.chosen.value).toEqual(ALL_IDS)
    expect(page.findAll('tbody :checked')).toHaveLength(ALL_IDS.length)
    await findChoiceOfAll(page).setValue(false)
    expect(state.chosen.value).toEqual([])
  })

  it('shows a dash while only a part is chosen, and chooses the others with a click then', async () => {
    const state = createTableState()
    const page = mountTable(state)
    const { element: all } = findChoiceOfAll(page)
    await findRowCheckbox(page, '2.4.7').setValue(true)
    expect([all.checked, all.indeterminate]).toEqual([false, true])
    all.click()
    await nextTick()
    expect([all.checked, all.indeterminate]).toEqual([true, false])
    expect(state.chosen.value).toEqual(ALL_IDS)
    await findRowCheckbox(page, '2.4.7').setValue(false)
    expect([all.checked, all.indeterminate]).toEqual([false, true])
  })

  it('checks the box above all rows once each of them is chosen', async () => {
    const page = mountTable(createTableState({ records: CRITERIA.slice(0, 2) }))
    await findRowCheckbox(page, '2.4.3').setValue(true)
    await findRowCheckbox(page, '3.2.1').setValue(true)
    expect(findChoiceOfAll(page).element.checked).toBe(true)
  })

  it('has nothing to do with the Enter key, which would start the first action', () => {
    const page = mountTable(createTableState())
    const enter = { key: 'Enter', bubbles: true, cancelable: true }
    const boxes = [findRowCheckbox(page, '2.4.7').element, findChoiceOfAll(page).element]
    const areAnswered = boxes.map((box) => box.dispatchEvent(new KeyboardEvent('keydown', enter)))
    expect(areAnswered).toEqual([false, false])
  })

  it('stays when people sort', async () => {
    const state = createTableState()
    const page = mountTable(state)
    await findRowCheckbox(page, '2.4.7').setValue(true)
    await findButton(page, 'Kriterium').trigger('click')
    expect(state.chosen.value).toEqual(['2.4.7'])
    expect(findRowCheckbox(page, '2.4.7').element.checked).toBe(true)
  })

  it('loses rows that leave the table, because an action would hit what nobody sees', async () => {
    const state = createTableState()
    state.chosen.value = ['2.4.7', '2.4.3']
    const page = mountTable(state)
    await showOnly(state, ['2.4.3', '3.2.1'])
    expect(state.chosen.value).toEqual(['2.4.3'])
    expect(findChoiceOfAll(page).element.indeterminate).toBe(true)
  })

  it('keeps the list of the app as long as all its rows stay', async () => {
    const state = createTableState()
    const chosen = ['2.4.3']
    state.chosen.value = chosen
    mountTable(state)
    await showOnly(state, ['2.4.3', '3.2.1'])
    expect(state.chosen.value).toEqual(chosen)
  })

  it('takes the focus of a click without any movement of the page', () => {
    const page = mountTable(createTableState())
    const boxes = [findRowCheckbox(page, '2.4.7').element, findChoiceOfAll(page).element]
    const focus = letBrowserReadFocusOptions()
    for (const box of boxes) {
      box.closest('label')!.click()
      expect(document.activeElement).toBe(box)
      expect(focus).toHaveBeenLastCalledWith({ preventScroll: true, focusVisible: false })
    }
  })

  describe('before the scripts of a page have arrived', () => {
    it('keeps what people have chosen until then', async () => {
      const state = createTableState()
      const { container, start } = await openServerPage(writeTable(), { ...state })
      container.querySelector<HTMLInputElement>('input[value="2.4.7"]')!.checked = true
      start()
      await vi.waitFor(() => expect(state.chosen.value).toEqual(['2.4.7']))
      expect(container.querySelector<HTMLInputElement>('input[value="2.4.7"]')!.checked).toBe(true)
    })

    it('chooses all rows if people have checked the box above them', async () => {
      const state = createTableState()
      const { container, start } = await openServerPage(writeTable(), { ...state })
      container.querySelector<HTMLInputElement>('.data-table-choose-all input')!.checked = true
      start()
      await vi.waitFor(() => expect(state.chosen.value).toEqual(ALL_IDS))
      expect(container.querySelectorAll('tbody :checked')).toHaveLength(ALL_IDS.length)
    })
  })
})
