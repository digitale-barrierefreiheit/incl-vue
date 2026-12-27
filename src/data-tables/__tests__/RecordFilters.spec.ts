/**
 * Checks how people filter a data table.
 *
 * @module
 */
import type { VueWrapper } from '@vue/test-utils'
import { beforeEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { CRITERIA } from './criteria.ts'
import {
  createTableState,
  findButton,
  findRowCheckbox,
  mountTable,
  type TableState,
} from './tables.ts'

/**
 * Field and group in a filter, written as in any form.
 */
const FILTERS = `
  <template #filters>
    <DbfTextField model-value="" label="Name oder Nummer" name="suche" />
    <DbfRadioGroup model-value="" legend="Stufe" name="stufe" optional>
      <DbfRadioButton value="a">A</DbfRadioButton>
      <DbfRadioButton value="aa">AA</DbfRadioButton>
    </DbfRadioGroup>
  </template>`

/**
 * Reads what stands above the table, and what screen readers read out as soon as it changes.
 *
 * @param page - Page with the table.
 * @returns The number of records with everything that is said about it.
 */
function readCount(page: VueWrapper): string {
  return page.get('.data-table-count [role="status"]').text()
}

describe('RecordFilters', () => {
  /**
   * State of the app.
   */
  let state: TableState

  /**
   * Page with the table.
   */
  let page: VueWrapper

  /**
   * Presses the button „Filtern“.
   */
  async function filter(): Promise<void> {
    await page.get('.data-table-filters').trigger('submit')
  }

  /**
   * Lets the app show the records that fit the filters.
   *
   * @param records - The records.
   */
  async function answer(records = CRITERIA.slice(0, 2)): Promise<void> {
    state.table.value = { ...state.table.value, records }
    await nextTick()
  }

  beforeEach(() => {
    state = createTableState({ total: 86 })
    page = mountTable(state, FILTERS)
  })

  it('lets the app load the records that fit when people press the button', async () => {
    const button = findButton(page, 'Filtern')
    expect(button.element.type).toBe('submit')
    expect(button.element.form).toBe(page.get('form').element)
    await filter()
    expect(state.filter).toHaveBeenCalledOnce()
  })

  it('is the first button of its form, so that the Enter key in a field filters, too', () => {
    const [first] = page.get('form').element.elements
    const buttons = Array.from(page.get('form').element.elements).filter(
      (control) => control instanceof HTMLButtonElement,
    )
    expect(first).toBeInstanceOf(HTMLInputElement)
    expect(buttons[0]).toBe(findButton(page, 'Filtern').element)
  })

  it('does not let the browser load another page', async () => {
    const submission = new Event('submit', { cancelable: true })
    page.get('form').element.dispatchEvent(submission)
    expect(submission.defaultPrevented).toBe(true)
  })

  it('has fields that neither ask for an answer nor say that they may stay empty', () => {
    const { innerHTML } = page.get('.data-table-filters').element
    expect(innerHTML).not.toContain('aria-required')
    expect(innerHTML).not.toContain('(freiwillig)')
  })

  it('undoes the choice, and says so together with the new number', async () => {
    await findRowCheckbox(page, '2.4.3').setValue(true)
    await filter()
    expect(state.chosen.value).toEqual([])
    expect(readCount(page)).toBe('7 von 86 Kriterien')
    await answer()
    expect(readCount(page)).toBe('2 von 86 Kriterien, nichts ausgewählt')
    expect(page.get('.data-table-count .visually-hidden').text()).toBe(', nichts ausgewählt')
  })

  it('says nothing more about the lost choice as soon as people choose again', async () => {
    await findRowCheckbox(page, '2.4.3').setValue(true)
    await filter()
    await answer()
    await findRowCheckbox(page, '2.4.3').setValue(true)
    expect(readCount(page)).toBe('2 von 86 Kriterien')
    await findRowCheckbox(page, '2.4.3').setValue(false)
    expect(readCount(page)).toBe('2 von 86 Kriterien')
  })

  it('says nothing about the choice if there was none', async () => {
    await filter()
    await answer()
    expect(readCount(page)).toBe('2 von 86 Kriterien')
  })

  it('says nothing about a lost choice any more after the next filter', async () => {
    await findRowCheckbox(page, '2.4.3').setValue(true)
    await filter()
    await answer()
    await filter()
    await answer(CRITERIA.slice(0, 3))
    expect(readCount(page)).toBe('3 von 86 Kriterien')
  })

  it('takes away a message about a missing choice together with the old rows', async () => {
    await findButton(page, 'Prüfliste drucken').trigger('click')
    expect(page.find('.field-error').exists()).toBe(true)
    await filter()
    await answer()
    expect(page.find('.field-error').exists()).toBe(false)
  })
})
