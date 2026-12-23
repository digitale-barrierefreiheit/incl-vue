/**
 * Checks how a column that sticks to the window makes room for its last entries, and that its marked entry
 * and the one with the focus are in view.
 *
 * @module
 */
import { flushPromises, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mountExample } from '../../__tests__/examples.ts'

/**
 * Height of the window in pixels.
 */
const WINDOW_HEIGHT = 600

/**
 * Height of an entry in pixels.
 */
const ENTRY_HEIGHT = 40

/**
 * Place of the column in pixels: at the start of the page, and later when it sticks to the window.
 */
const PLACE = { start: 150, stuck: 16 }

/**
 * Largest height of the column in pixels.
 */
const LARGEST_HEIGHT = WINDOW_HEIGHT - 2 * PLACE.stuck

/**
 * How far the column is scrolled in pixels.
 */
let scrollTop = 0

/**
 * Reads the room that the column has below its last entry.
 *
 * @param column - Column on the page.
 * @returns The room as the CSS of the design system knows it.
 */
function readRoom(column: HTMLElement): string {
  return column.style.getPropertyValue('--dbf-list-room')
}

/**
 * Shows a column with several entries at the start of a page.
 *
 * @param count - Number of entries, of which the last one is that of the current page.
 * @param position - How the CSS of the app places the column.
 * @returns The column.
 */
async function mountColumn(count: number, position = 'sticky'): Promise<VueWrapper> {
  window.history.replaceState(null, '', `/${count}`)
  const column = mountExample(
    `<DbfNavigation label="Kapitel" style="position: ${position}; top: ${PLACE.stuck}px">
      <DbfNavigationList>
        <DbfNavigationLink v-for="entry in ${count}" :key="entry" :to="'/' + entry">
          {{ entry }}
        </DbfNavigationLink>
      </DbfNavigationList>
    </DbfNavigation>`,
  )
  await flushPromises()
  return column
}

beforeEach(() => {
  scrollTop = 0
  vi.stubGlobal('innerHeight', WINDOW_HEIGHT)
  vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockImplementation(function (
    this: HTMLElement,
  ) {
    const room = parseFloat(readRoom(this)) || 0
    return this.querySelectorAll('li').length * ENTRY_HEIGHT + room
  })
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(function (
    this: HTMLElement,
  ) {
    return Math.min(this.scrollHeight, LARGEST_HEIGHT)
  })
  vi.spyOn(HTMLElement.prototype, 'scrollTop', 'get').mockImplementation(() => scrollTop)
  vi.spyOn(HTMLElement.prototype, 'scrollTop', 'set').mockImplementation(function (
    this: HTMLElement,
    top: number,
  ) {
    scrollTop = Math.max(0, Math.min(top, this.scrollHeight - this.clientHeight))
  })
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: HTMLElement,
  ) {
    const column = this.closest('nav')!
    const entries = [...column.querySelectorAll('a')]
    const place = entries.indexOf(this as HTMLAnchorElement) * ENTRY_HEIGHT - scrollTop
    return this === column
      ? new DOMRect(0, PLACE.start, 200, column.clientHeight)
      : new DOMRect(0, PLACE.start + place, 200, ENTRY_HEIGHT)
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
  window.history.replaceState(null, '', '/')
})

describe('a column that sticks to the window', () => {
  it('has as much room below its last entry as it stands lower at the start of the page', async () => {
    const column = await mountColumn(20)
    const { element } = column.get('nav')
    expect(readRoom(element)).toBe(`${PLACE.start - PLACE.stuck}px`)
    expect(element.style.position).toBe('sticky')
  })

  it.each([12, 13, 20])(
    'shows the last one of %i entries at the start of the page if it is the current one',
    async (count) => {
      const column = await mountColumn(count)
      const { top, bottom } = column.get('[aria-current]').element.getBoundingClientRect()
      expect(top).toBeGreaterThanOrEqual(PLACE.start)
      expect(bottom).toBeLessThanOrEqual(WINDOW_HEIGHT)
    },
  )

  it('needs no more room if all entries fit into the window', async () => {
    const column = await mountColumn(11)
    expect(readRoom(column.get('nav').element)).toBe('0px')
    expect(scrollTop).toBe(0)
  })
})

describe('any other navigation', () => {
  it('stays as it is', async () => {
    const navigation = await mountColumn(20, 'static')
    expect(navigation.get('nav').attributes('style')).toBe('position: static; top: 16px;')
  })
})

describe('an entry with the focus', () => {
  it('comes into view as a whole when people reach it with the keyboard', async () => {
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView')
    const column = await mountColumn(20)
    const entry = column.get('a').element
    entry.focus()
    expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({ block: 'nearest' })
    expect(scrollIntoView.mock.contexts).toEqual([entry])
  })

  it('stays where it is when people click it, or else they would miss it', async () => {
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView')
    const column = await mountColumn(20)
    const entry = column.get('a').element
    vi.spyOn(entry, 'matches').mockReturnValue(false)
    entry.focus()
    expect(entry.matches).toHaveBeenCalledWith(':focus-visible')
    expect(scrollIntoView).not.toHaveBeenCalled()
  })
})
