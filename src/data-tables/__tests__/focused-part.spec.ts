/**
 * Checks that whatever gets the focus in a data table is in view as a whole.
 *
 * @module
 */
import type { VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CRITERIA } from './criteria.ts'
import { drawTables, resize } from './drawn-table.ts'
import { createTableState, findButton, findRowCheckbox, mountTable } from './tables.ts'

describe('useFocusedPart', () => {
  /**
   * Page with a table and a deleted row.
   */
  let page: VueWrapper

  /**
   * Classes or names of the elements that have come into view.
   */
  let inView: string[]

  /**
   * Functions that wait until the browser draws the page.
   */
  let frames: FrameRequestCallback[]

  /**
   * Places an element in the window.
   *
   * @param element - The element.
   * @param top - Place of its upper edge in pixels.
   */
  function place(element: Element, top: number): void {
    vi.spyOn(element, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, top, 200, 52))
  }

  /**
   * Gives the focus to an element, and draws the page until everything has answered.
   *
   * @param element - The element.
   */
  function focus(element: HTMLElement): void {
    element.focus()
    while (frames.length > 0) frames.splice(0).forEach((draw) => draw(0))
  }

  beforeEach(() => {
    drawTables()
    frames = []
    inView = []
    vi.stubGlobal('requestAnimationFrame', (draw: FrameRequestCallback) => frames.push(draw))
    vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(function (this: Element) {
      inView.push(this.className || this.tagName)
    })
    vi.spyOn(window, 'scrollBy')
    page = mountTable(createTableState({ actionsAtTop: true }))
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('shows a checkbox that the keyboard has reached', () => {
    const { element } = findRowCheckbox(page, '2.4.7')
    place(element, 740)
    focus(element)
    expect(inView).toEqual(['field-checkbox'])
  })

  it('waits until the browser has scrolled itself, which some do a little later', () => {
    const { element } = findRowCheckbox(page, '2.4.7')
    place(element, 740)
    element.focus()
    expect(inView).toEqual([])
    frames.splice(0).forEach((draw) => draw(0))
    expect(inView).toEqual([])
    frames.splice(0).forEach((draw) => draw(0))
    expect(inView).toEqual(['field-checkbox'])
  })

  it('shows an element that comes into the window only with the next scroll', () => {
    const { element } = findRowCheckbox(page, '2.4.7')
    place(element, 2000)
    focus(element)
    expect(inView).toEqual([])
    place(element, 740)
    window.dispatchEvent(new Event('scroll'))
    window.dispatchEvent(new Event('scroll'))
    expect(inView).toEqual(['field-checkbox'])
  })

  it('shows the link behind the rows, which gets its size only with the focus', () => {
    const link = page.get<HTMLElement>('.data-table-to-actions').element
    place(link, 740)
    focus(link)
    expect(inView).toEqual(['data-table-to-actions'])
  })

  it('leaves alone what stands above the rows', () => {
    const { element } = findButton(page, 'Prüfliste drucken')
    place(element, 740)
    focus(element)
    expect(inView).toEqual([])
  })

  it('shows a notice together with its button', async () => {
    const [first, second] = CRITERIA
    const state = createTableState({ records: [first, second] })
    state.chosen.value = [first!.id]
    state.act = () => {
      state.table.value = { ...state.table.value, records: [second] }
    }
    const notice = '<div class="notice"><button id="undo">Zurück</button></div>'
    page.unmount()
    page = mountTable(state, `<template #deleted>${notice}</template>`)
    await findButton(page, 'Prüfliste drucken').trigger('click')
    const { element: undo } = page.get<HTMLElement>('#undo')
    place(undo, 740)
    inView = []
    focus(undo)
    expect(inView).toEqual(['notice'])
  })

  it('does not scroll again when people come back from another window', () => {
    const { element } = findRowCheckbox(page, '2.4.7')
    place(element, 740)
    focus(element)
    inView = []
    element.dispatchEvent(new FocusEvent('focusout', { bubbles: true }))
    element.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
    while (frames.length > 0) frames.splice(0).forEach((draw) => draw(0))
    expect(inView).toEqual([])
  })

  describe('in the heads', () => {
    /**
     * Button of a column.
     */
    let head: HTMLButtonElement

    beforeEach(() => {
      head = findButton(page, 'Stufe').element
    })

    it('scrolls back until they stand in their place again', () => {
      place(page.get('thead').element, -80)
      focus(head)
      expect(window.scrollBy).toHaveBeenCalledExactlyOnceWith({ top: -80, behavior: 'instant' })
      expect(inView).toEqual([])
    })

    it('leaves the page alone if they stand there', () => {
      place(page.get('thead').element, 0)
      focus(head)
      expect(window.scrollBy).not.toHaveBeenCalled()
    })

    it('scrolls back also when the table gets another size, but not if people read below it', async () => {
      place(page.get('thead').element, 0)
      focus(head)
      place(page.get('thead').element, -20)
      await resize('.table-scroll')
      expect(window.scrollBy).toHaveBeenCalledExactlyOnceWith({ top: -20, behavior: 'instant' })
      place(page.get('thead').element, -80)
      await resize('.table-scroll')
      expect(window.scrollBy).toHaveBeenCalledOnce()
    })

    it('shows only the button where the heads scroll with the rows', async () => {
      await resize('.table-scroll', { staysInView: false })
      place(head, 740)
      focus(head)
      expect(inView).toEqual(['data-table-sort'])
    })
  })

  it('forgets everything when the table leaves the page', () => {
    const { element } = findRowCheckbox(page, '2.4.7')
    place(element, 2000)
    focus(element)
    page.unmount()
    window.dispatchEvent(new Event('scroll'))
    expect(inView).toEqual([])
  })
})
