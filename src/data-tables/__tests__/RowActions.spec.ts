/**
 * Checks what people can do with the chosen rows of a data table.
 *
 * @module
 */
import type { VueWrapper } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { openServerPage } from '../../__tests__/server-pages.ts'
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
 * Two actions of a table.
 */
const ACTIONS = [
  { name: 'print', label: 'Prüfliste drucken' },
  { name: 'export', label: 'Als Tabelle speichern', icon: 'download' },
]

describe('RowActions', () => {
  /**
   * State of the app.
   */
  let state: TableState

  /**
   * Page with the table.
   */
  let page: VueWrapper

  beforeEach(() => {
    state = createTableState({ actions: ACTIONS })
    page = mountTable(state)
  })

  /**
   * Finds the message about a missing choice.
   *
   * @returns The message, which may be missing.
   */
  function findMessage() {
    return page.find<HTMLElement>('.data-table-actions .field-error')
  }

  it('tells the app which action people want', async () => {
    await findRowCheckbox(page, '2.4.7').setValue(true)
    await findButton(page, 'Als Tabelle speichern').trigger('click')
    expect(state.act).toHaveBeenCalledExactlyOnceWith('export')
    expect(findMessage().exists()).toBe(false)
  })

  it('sends no form of its own, but does without JavaScript', async () => {
    const { element: button } = findButton(page, 'Prüfliste drucken')
    const click = new MouseEvent('click', { bubbles: true, cancelable: true })
    button.dispatchEvent(click)
    expect(click.defaultPrevented).toBe(true)
    expect([button.type, button.name, button.value]).toEqual(['submit', 'aktion', 'print'])
  })

  it('fills the first button as soon as it has an effect', async () => {
    const [print, save] = ACTIONS.map(({ label }) => findButton(page, label))
    expect(print!.classes()).toEqual(['button-secondary'])
    await findRowCheckbox(page, '2.4.7').setValue(true)
    expect(print!.classes()).toEqual(['button'])
    expect(save!.classes()).toEqual(['button-secondary'])
  })

  it('fills no button in a toolbar, where that would mean that it is on', async () => {
    state.table.value = { ...state.table.value, toolbar: 'separate' }
    await nextTick()
    await findRowCheckbox(page, '2.4.7').setValue(true)
    expect(findButton(page, 'Prüfliste drucken').classes()).toEqual(['button-secondary'])
  })

  it('shows a symbol before the words of an action', () => {
    const [print, save] = ACTIONS.map(({ label }) => findButton(page, label))
    expect(print!.find('.icon').exists()).toBe(false)
    expect(save!.get('.icon').attributes()).toEqual({
      class: 'icon icon-download',
      'aria-hidden': 'true',
    })
  })

  describe('the number of chosen rows', () => {
    it('stands beside the buttons, which all refer to it', async () => {
      const count = page.get('.data-table-chosen')
      expect(count.text()).toBe('Nichts ausgewählt')
      await findRowCheckbox(page, '2.4.7').setValue(true)
      expect(count.text()).toBe('1 Kriterium ausgewählt')
      await findRowCheckbox(page, '2.4.3').setValue(true)
      expect(count.text()).toBe('2 Kriterien ausgewählt')
      const buttons = page.findAll('.data-table-actions button')
      const references = buttons.map((button) => button.attributes('aria-describedby'))
      expect(references).toEqual([count.attributes('id'), count.attributes('id')])
    })

    it('has room for its longest words from the start', () => {
      expect(page.get('.data-table-chosen').attributes()).toMatchObject({
        'data-words-one': '1 Kriterium ausgewählt',
        'data-words-all': '7 Kriterien ausgewählt',
      })
    })

    it('stays empty as long as no script counts', async () => {
      const { container, start } = await openServerPage(writeTable(), { ...state })
      const count = container.querySelector('.data-table-chosen')!
      expect(count.textContent).toBe('')
      expect(count.hasAttribute('data-words-one')).toBe(false)
      start()
      await nextTick()
      expect(count.textContent).toBe('Nichts ausgewählt')
    })
  })

  describe('without a choice', () => {
    it('says what is missing instead of telling the app', async () => {
      await findButton(page, 'Prüfliste drucken').trigger('click')
      expect(state.act).not.toHaveBeenCalled()
      expect(findMessage().text()).toBe('Fehler: Wähle mindestens ein Kriterium aus.')
      expect(
        page.get('.data-table-actions [aria-live="assertive"]').element.firstElementChild,
      ).toBe(findMessage().element)
    })

    it('writes the message anew with every further press, so that screen readers read it again', async () => {
      await findButton(page, 'Prüfliste drucken').trigger('click')
      const { element } = findMessage()
      await findButton(page, 'Prüfliste drucken').trigger('click')
      expect(findMessage().element).not.toBe(element)
      expect(page.findAll('.field-error')).toHaveLength(1)
    })

    it('shows the message as a whole, at last, and the button', async () => {
      const inView: Element[] = []
      vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(function (
        this: Element,
        options,
      ) {
        expect(options).toEqual({ block: 'nearest', behavior: 'instant' })
        inView.push(this)
      })
      await findButton(page, 'Als Tabelle speichern').trigger('click')
      expect(inView).toEqual([
        findButton(page, 'Als Tabelle speichern').element,
        findMessage().element,
      ])
    })
  })

  describe('the message', () => {
    beforeEach(async () => {
      await findButton(page, 'Prüfliste drucken').trigger('click')
    })

    it('goes with the first choice, but leaves its room free, so that no row moves', async () => {
      await findRowCheckbox(page, '2.4.7').setValue(true)
      expect(findMessage().element.style.visibility).toBe('hidden')
    })

    it('comes back with the next press without a choice', async () => {
      await findRowCheckbox(page, '2.4.7').setValue(true)
      await findRowCheckbox(page, '2.4.7').setValue(false)
      expect(findMessage().element.style.visibility).toBe('hidden')
      await findButton(page, 'Prüfliste drucken').trigger('click')
      expect(findMessage().element.style.visibility).toBe('')
    })

    it('stays when people sort', async () => {
      await findButton(page, 'Kriterium').trigger('click')
      expect(findMessage().element.style.visibility).toBe('')
    })
  })

  describe('the link past all rows', () => {
    /**
     * Follows the link.
     *
     * @param selector - Selector of the link.
     * @returns The click, as the browser reports it.
     */
    function follow(selector: string): MouseEvent {
      const click = new MouseEvent('click', { bubbles: true, cancelable: true })
      page.get(selector).element.dispatchEvent(click)
      return click
    }

    it('gives the focus to the first action', () => {
      const { element: button } = findButton(page, 'Prüfliste drucken')
      const focus = vi.spyOn(button, 'focus')
      expect(follow('.data-table-choose-all a').defaultPrevented).toBe(true)
      expect(document.activeElement).toBe(button)
      expect(focus).toHaveBeenCalledExactlyOnceWith({ preventScroll: true })
    })

    it('does so from the end, too, if the actions stand above the rows', async () => {
      state.table.value = { ...state.table.value, actionsAtTop: true }
      await nextTick()
      follow('.data-table-to-actions')
      expect(document.activeElement).toBe(findButton(page, 'Prüfliste drucken').element)
    })
  })

  it('is missing when no record is left', async () => {
    state.table.value = { ...state.table.value, records: [] }
    await nextTick()
    expect(page.find('.data-table-actions').exists()).toBe(false)
    state.table.value = { ...state.table.value, records: CRITERIA }
    await nextTick()
    expect(page.find('.data-table-actions').exists()).toBe(true)
  })
})
