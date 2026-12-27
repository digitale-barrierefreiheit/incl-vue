/**
 * Checks how people sort a data table.
 *
 * @module
 */
import type { VueWrapper } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { computed, nextTick, ref, type Ref } from 'vue'
import { CRITERIA } from './criteria.ts'
import { createTableState, findButton, mountTable, readRows } from './tables.ts'

/**
 * Numbers of the criteria in their natural order.
 */
const BY_NUMBER = ['1.4.13', '2.4.3', '2.4.7', '2.4.11', '2.4.12', '2.4.13', '3.2.1']

/**
 * Numbers of the criteria from the lowest level to the highest one.
 */
const BY_LEVEL = ['2.4.3', '3.2.1', '1.4.13', '2.4.7', '2.4.11', '2.4.12', '2.4.13']

/**
 * Reads what screen readers read out after people have sorted.
 *
 * @param page - Page with the table.
 * @returns Words of the invisible line.
 */
function readSpokenOrder(page: VueWrapper): string {
  return page.get('.visually-hidden[role="status"]').text()
}

/**
 * Lets some time pass, after which the page shows what has changed.
 *
 * @param time - Time in milliseconds.
 */
async function wait(time: number): Promise<void> {
  vi.advanceTimersByTime(time)
  await nextTick()
}

/**
 * Lets the parts of a table stand somewhere in the window.
 *
 * @param page - Page with the table.
 * @param tops - Place of the upper edge in pixels for each part, by its selector.
 * @returns The element that shall come into view, which notes what scrolls to it.
 */
function placeTable(page: VueWrapper, tops: Record<string, number>): HTMLElement {
  Object.entries(tops).forEach(([selector, top]) => {
    const box = new DOMRect(0, top, 600, 52)
    vi.spyOn(page.get(selector).element, 'getBoundingClientRect').mockReturnValue(box)
  })
  const table = page.get<HTMLElement>('table').element
  vi.spyOn(table, 'scrollIntoView')
  return table
}

describe('useTableSorting', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] })
  })

  it('sorts by the name of a column, and the other way round with the next press', async () => {
    const state = createTableState()
    const page = mountTable(state)
    expect(readRows(page)).toEqual(BY_LEVEL)
    await findButton(page, 'Kriterium').trigger('click')
    expect(state.order.value).toBe('kriterium-aufsteigend')
    expect(readRows(page)).toEqual(BY_NUMBER)
    await findButton(page, 'Kriterium').trigger('click')
    expect(state.order.value).toBe('kriterium-absteigend')
    expect(readRows(page)).toEqual(BY_NUMBER.toReversed())
  })

  it('says only at the sorted column how it is sorted', async () => {
    const page = mountTable(createTableState())
    await findButton(page, 'Prinzip').trigger('click')
    const directions = page.findAll('thead th').map((head) => head.attributes('aria-sort'))
    expect(directions).toEqual([undefined, undefined, undefined, 'ascending'])
    await findButton(page, 'Prinzip').trigger('click')
    expect(page.get('[aria-sort]').attributes('aria-sort')).toBe('descending')
  })

  it('sorts with the dropdown, but only when people press the button beside it', async () => {
    const state = createTableState()
    const page = mountTable(state)
    await page.get('.data-table-sorting select').setValue('kriterium-absteigend')
    expect(readRows(page)).toEqual(BY_LEVEL)
    await findButton(page, 'Sortieren').trigger('click')
    expect(state.order.value).toBe('kriterium-absteigend')
    expect(readRows(page)).toEqual(BY_NUMBER.toReversed())
    expect(state.filter).not.toHaveBeenCalled()
  })

  it('shows in the dropdown how the table is sorted now', async () => {
    const page = mountTable(createTableState())
    const dropdown = page.get<HTMLSelectElement>('.data-table-sorting select').element
    expect(dropdown.value).toBe('stufe-aufsteigend')
    await findButton(page, 'Stufe').trigger('click')
    expect(dropdown.value).toBe('stufe-absteigend')
  })

  it('sorts only once while people hold the Enter key', () => {
    const { element } = findButton(mountTable(createTableState()), 'Stufe')
    const options = { key: 'Enter', bubbles: true, cancelable: true }
    expect(element.dispatchEvent(new KeyboardEvent('keydown', options))).toBe(true)
    expect(element.dispatchEvent(new KeyboardEvent('keydown', { ...options, repeat: true }))).toBe(
      false,
    )
  })

  it('tells screen readers a moment later, and nobody finds the sentence who reads on', async () => {
    const page = mountTable(createTableState())
    await findButton(page, 'Stufe').trigger('click')
    expect(readSpokenOrder(page)).toBe('')
    await wait(150)
    expect(readSpokenOrder(page)).toBe('Sortiert nach Stufe, absteigend')
    await wait(5000)
    expect(readSpokenOrder(page)).toBe('')
  })

  it('tells the order again if people choose the one that the table has already', async () => {
    const page = mountTable(createTableState())
    await findButton(page, 'Sortieren').trigger('click')
    await wait(150)
    expect(readSpokenOrder(page)).toBe('Sortiert nach Stufe, aufsteigend')
  })

  describe('with an app that writes the order into its address', () => {
    /**
     * Order in the address.
     */
    let address: Ref<string>

    /**
     * Order that comes into the address in a moment.
     */
    let nextOrder: string

    /**
     * Page with the table.
     */
    let page: VueWrapper

    /**
     * Lets the new order arrive in the address.
     */
    async function arrive(): Promise<void> {
      address.value = nextOrder
      await nextTick()
    }

    beforeEach(() => {
      address = ref('stufe-aufsteigend')
      const order = computed({
        get: () => address.value,
        set: (newOrder) => {
          nextOrder = newOrder
        },
      })
      page = mountTable({ ...createTableState(), order })
    })

    it('tells screen readers only when the rows stand in the new order', async () => {
      await findButton(page, 'Stufe').trigger('click')
      await wait(1000)
      expect(readSpokenOrder(page)).toBe('')
      await arrive()
      await wait(150)
      expect(readSpokenOrder(page)).toBe('Sortiert nach Stufe, absteigend')
    })

    it('shows the beginning only when the rows stand in the new order', async () => {
      const table = placeTable(page, { table: -1, thead: 0, tbody: 52 })
      await findButton(page, 'Stufe').trigger('click')
      await nextTick()
      expect(table.scrollIntoView).not.toHaveBeenCalled()
      await arrive()
      expect(table.scrollIntoView).toHaveBeenCalledOnce()
    })
  })

  describe('with several pages', () => {
    /**
     * State of the app at the first of its pages.
     */
    let state: ReturnType<typeof createTableState>

    /**
     * Lets the app show the records that stand on the page now.
     */
    async function answer(): Promise<void> {
      state.table.value = { ...state.table.value, records: CRITERIA.toReversed() }
      await nextTick()
    }

    beforeEach(() => {
      state = createTableState({ found: 86, page: 1, pages: 13 })
      state.order.value = 'kriterium-absteigend'
    })

    it('shows the records as the app has sorted them', async () => {
      const page = mountTable(state)
      expect(readRows(page)).toEqual(BY_LEVEL)
      await findButton(page, 'Stufe').trigger('click')
      expect(state.order.value).toBe('stufe-aufsteigend')
      expect(readRows(page)).toEqual(BY_LEVEL)
      await answer()
      expect(readRows(page)).toEqual(BY_LEVEL.toReversed())
    })

    it('tells screen readers only when the app has sorted them', async () => {
      const page = mountTable(state)
      await findButton(page, 'Stufe').trigger('click')
      await wait(1000)
      expect(readSpokenOrder(page)).toBe('')
      await answer()
      await wait(150)
      expect(readSpokenOrder(page)).toBe('Sortiert nach Stufe, aufsteigend')
    })

    it('tells nothing about other records that arrive later', async () => {
      const page = mountTable(state)
      await findButton(page, 'Stufe').trigger('click')
      await answer()
      await wait(6000)
      await answer()
      await wait(150)
      expect(readSpokenOrder(page)).toBe('')
    })
  })

  describe('shows where the new order begins', () => {
    it.each([
      ['the table begins above the window', { table: -1, thead: 0, tbody: 52 }],
      ['the heads stand before the first row', { table: 0, thead: 0, tbody: 20 }],
    ])('if %s', async (_situation, tops) => {
      const page = mountTable(createTableState())
      const table = placeTable(page, tops)
      await findButton(page, 'Stufe').trigger('click')
      await nextTick()
      expect(table.scrollIntoView).toHaveBeenCalledExactlyOnceWith({
        block: 'start',
        behavior: 'instant',
      })
    })

    it('without scrolling if that is in view', async () => {
      const page = mountTable(createTableState())
      const table = placeTable(page, { table: 100, thead: 100, tbody: 151.5 })
      await findButton(page, 'Stufe').trigger('click')
      await nextTick()
      expect(table.scrollIntoView).not.toHaveBeenCalled()
    })
  })
})
