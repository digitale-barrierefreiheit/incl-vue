/**
 * Checks what a data table tells its styles and the browser, so that heads and actions stay in view and cover nothing.
 *
 * @module
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { mountExample } from '../../__tests__/examples.ts'
import { CRITERIA } from './criteria.ts'
import { countObservers, drawing, drawTables, resize } from './drawn-table.ts'
import { createTableState, findButton, findRowCheckbox, mountTable, writeTable } from './tables.ts'

/**
 * Reads how high the table says that its actions are.
 *
 * @returns The height without the message, and the height now.
 */
function readBar(): string[] {
  const { style } = document.querySelector<HTMLElement>('.data-table')!
  return ['--dbf-data-table-bar', '--dbf-data-table-bar-now'].map((name) =>
    style.getPropertyValue(name),
  )
}

/**
 * Reads which part of the window the browser keeps free.
 *
 * @returns The room at the upper edge and at the lower one, each for the browser and for the styles.
 */
function readFreeEdges(): string[][] {
  const { style } = document.documentElement
  return [
    [style.scrollPaddingBlockStart, style.getPropertyValue('--dbf-covered-start')],
    [style.scrollPaddingBlockEnd, style.getPropertyValue('--dbf-covered-end')],
  ]
}

describe('useTableEdges', () => {
  beforeEach(drawTables)
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('tells the styles that the table fits, so that its heads stay in view', () => {
    const page = mountTable(createTableState())
    expect(page.get('.table-scroll').attributes('data-fits')).toBe('')
  })

  it('tells them when it does not fit any more, and when it does again', async () => {
    const page = mountTable(createTableState())
    await resize('.table-scroll', { regionWidth: 798 })
    expect(page.get('.table-scroll').attributes('data-fits')).toBeUndefined()
    expect(readFreeEdges()[0]).toEqual(['', ''])
    await resize('.data-table-records', { tableWidth: 799 })
    expect(page.get('.table-scroll').attributes('data-fits')).toBe('')
  })

  it('keeps the edges free that heads and actions cover', () => {
    mountTable(createTableState())
    expect(readFreeEdges()).toEqual([
      ['52px', '52px'],
      ['76px', '76px'],
    ])
  })

  it('keeps the upper edge free of both if the actions stand above the rows', () => {
    drawing.areActionsAtTop = true
    mountTable(createTableState({ actionsAtTop: true }))
    expect(readFreeEdges()).toEqual([
      ['128px', '128px'],
      ['', ''],
    ])
  })

  it('leaves the edges alone in a low window, where both scroll with the rows', async () => {
    mountTable(createTableState())
    drawing.staysInView = false
    window.dispatchEvent(new Event('resize'))
    expect(readFreeEdges()).toEqual([
      ['', ''],
      ['', ''],
    ])
  })

  it('leaves them alone without actions and heads', () => {
    drawing.headsHeight = 0
    mountTable(createTableState({ actions: [] }))
    expect(readFreeEdges()).toEqual([
      ['', ''],
      ['', ''],
    ])
    expect(readBar()).toEqual(['', ''])
  })

  it('says how high the actions are, also without their message', async () => {
    mountTable(createTableState())
    expect(readBar()).toEqual(['76px', '76px'])
    await resize('.data-table-actions', { messageHeight: 32 })
    expect(readBar()).toEqual(['76px', '116px'])
    expect(readFreeEdges()[1]).toEqual(['116px', '116px'])
  })

  it('lets heads and actions scroll where only a part of the page does so', () => {
    mountExample(`<main data-overflow="auto">${writeTable()}</main>`, { ...createTableState() })
    expect(document.querySelector('.table-scroll')!.hasAttribute('data-fits')).toBe(false)
    expect(readBar()[0]).toBe('')
  })

  it('follows a table that comes and goes with its records', async () => {
    const state = createTableState({ records: [] })
    const page = mountTable(state)
    expect(readFreeEdges()[1]).toEqual(['', ''])
    state.table.value = { ...state.table.value, records: CRITERIA }
    await nextTick()
    await resize('.table-scroll')
    expect(page.get('.table-scroll').attributes('data-fits')).toBe('')
    expect(readFreeEdges()[1]).toEqual(['76px', '76px'])
    state.table.value = { ...state.table.value, records: [] }
    await nextTick()
    expect(readFreeEdges()).toEqual([
      ['', ''],
      ['', ''],
    ])
    expect(readBar()).toEqual(['', ''])
  })

  it('keeps the edges free for the highest parts if a page has several tables', async () => {
    const page = mountExample(`<div>${writeTable()}<hr v-if="isOver" />${writeTable()}</div>`, {
      ...createTableState(),
      isOver: false,
    })
    expect(readFreeEdges()[0]).toEqual(['52px', '52px'])
    expect(page.findAll('[data-fits]')).toHaveLength(2)
  })

  it('leaves nothing behind when the table leaves the page', async () => {
    const page = mountTable(createTableState())
    page.unmount()
    await nextTick()
    expect(readFreeEdges()).toEqual([
      ['', ''],
      ['', ''],
    ])
    expect(countObservers()).toBe(0)
  })

  describe('what has the focus', () => {
    /**
     * Lets an element have the focus from the keyboard, which jsdom does not know from a script.
     *
     * @param element - The element.
     */
    function focusWithKeyboard(element: HTMLElement): void {
      element.focus()
      vi.spyOn(element, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 100, 200, 44))
      vi.spyOn(element, 'scrollIntoView')
    }

    it('stays in view when the table gets another width', async () => {
      const page = mountTable(createTableState())
      const { element } = findRowCheckbox(page, '2.4.7')
      focusWithKeyboard(element)
      await resize('.table-scroll')
      expect(element.scrollIntoView).toHaveBeenCalledOnce()
    })

    it('stays where it is when only the actions get higher, because people may scroll just then', async () => {
      const page = mountTable(createTableState())
      const { element } = findRowCheckbox(page, '2.4.7')
      focusWithKeyboard(element)
      await resize('.data-table-actions', { messageHeight: 32 })
      expect(element.scrollIntoView).not.toHaveBeenCalled()
    })

    it('does not matter outside of the rows', async () => {
      const page = mountTable(createTableState())
      const { element } = findButton(page, 'Prüfliste drucken')
      focusWithKeyboard(element)
      await resize('.table-scroll')
      expect(element.scrollIntoView).not.toHaveBeenCalled()
    })
  })
})
