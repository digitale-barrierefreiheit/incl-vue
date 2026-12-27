/**
 * Checks that the message about a missing choice comes and goes without moving the rows under the finger.
 *
 * @module
 */
import type { VueWrapper } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { createTableState, findButton, findRowCheckbox, mountTable } from './tables.ts'

/**
 * How high the message is in pixels.
 */
const MESSAGE_HEIGHT = 40

describe('useChoiceError', () => {
  /**
   * Page with the table.
   */
  let page: VueWrapper

  /**
   * Upper edge of the actions in the window, in pixels. The rows reach from 0 to 600.
   */
  let barTop: number

  /**
   * Whether the actions stand above the rows, so that these move down with a message.
   */
  let isBarAbove: boolean

  /**
   * Whether the browser may scroll by itself to keep the rows in their place, each time the message changes.
   */
  let anchors: string[]

  /**
   * Finds the message.
   *
   * @returns The message, which may be missing.
   */
  function findMessage() {
    return page.find<HTMLElement>('.field-error')
  }

  /**
   * Lets the page stand still after people have scrolled.
   */
  async function endScroll(): Promise<void> {
    window.dispatchEvent(new Event('scrollend'))
    await nextTick()
    await nextTick()
  }

  beforeEach(() => {
    barTop = 500
    isBarAbove = false
    anchors = []
    page = mountTable(createTableState())
    vi.spyOn(page.get('.data-table-actions').element, 'getBoundingClientRect').mockImplementation(
      () => new DOMRect(0, barTop, 600, 76),
    )
    vi.spyOn(page.get('table').element, 'getBoundingClientRect').mockImplementation(
      () => new DOMRect(0, isBarAbove && findMessage().exists() ? MESSAGE_HEIGHT : 0, 600, 600),
    )
    const region = page.get('.data-table-actions [aria-live]').element
    vi.spyOn(region, 'insertBefore').mockImplementation(function (this: Node, node, place) {
      anchors.push(document.documentElement.style.overflowAnchor)
      return Node.prototype.insertBefore.call(this, node, place) as typeof node
    })
    vi.spyOn(window, 'scrollTo')
    vi.spyOn(window, 'scrollBy')
  })

  it('keeps the browser from scrolling by itself while the message appears', async () => {
    window.scrollY = 300
    await findButton(page, 'Prüfliste drucken').trigger('click')
    expect(anchors).toContain('none')
    expect(document.documentElement.style.overflowAnchor).toBe('')
    expect(vi.mocked(window.scrollTo).mock.calls).toEqual([
      [{ top: 299, behavior: 'instant' }],
      [{ top: 300, behavior: 'instant' }],
    ])
    window.scrollY = 0
  })

  describe('after the first choice', () => {
    beforeEach(async () => {
      await findButton(page, 'Prüfliste drucken').trigger('click')
      await findRowCheckbox(page, '2.4.7').setValue(true)
      vi.mocked(window.scrollBy).mockClear()
    })

    it('takes the room of the message away once people have scrolled, if it covers rows', async () => {
      await endScroll()
      expect(findMessage().exists()).toBe(false)
      expect(window.scrollBy).toHaveBeenCalledExactlyOnceWith({ top: 0, behavior: 'instant' })
    })

    it.each([
      ['below', 601],
      ['above', -1],
    ])('leaves the room there as long as the actions stand %s the rows', async (_place, top) => {
      barTop = top
      await endScroll()
      expect(findMessage().exists()).toBe(true)
      barTop = 500
      await endScroll()
      expect(findMessage().exists()).toBe(false)
    })

    it('scrolls back as far as the rows move up', async () => {
      isBarAbove = true
      barTop = 60
      await endScroll()
      expect(findMessage().exists()).toBe(false)
      expect(window.scrollBy).toHaveBeenCalledExactlyOnceWith({
        top: -MESSAGE_HEIGHT,
        behavior: 'instant',
      })
    })

    it('leaves a new message alone', async () => {
      await findRowCheckbox(page, '2.4.7').setValue(false)
      await findButton(page, 'Prüfliste drucken').trigger('click')
      await endScroll()
      expect(findMessage().element.style.visibility).toBe('')
    })

    it('forgets the message when the table leaves the page', async () => {
      page.unmount()
      await endScroll()
      expect(window.scrollBy).not.toHaveBeenCalled()
    })
  })
})
