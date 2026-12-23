/**
 * Column in which Tabs stand. In a browser its width decides through the CSS of the design system whether the
 * names have room beside each other; jsdom draws no page.
 *
 * @module
 */
import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, vi } from 'vitest'

/**
 * Says in place of the CSS of the design system that the names have room.
 */
const ROOM = '.tabs-list { --dbf-tabs: 1 }'

/**
 * Style sheet of the page.
 */
const styleSheet = document.createElement('style')

/**
 * Functions that wait for another size of the elements that they watch.
 */
const watchers = new Map<SizeObserver, () => void>()

/**
 * Tells of another size, as a browser does when it has drawn the page.
 */
class SizeObserver {
  /**
   * Notes whom to tell.
   *
   * @param callback - Called with every new size.
   */
  constructor(callback: () => void) {
    watchers.set(this, callback)
  }

  /**
   * Begins to watch an element. Which one does not matter, because all of them change with the column.
   */
  observe = (): void => undefined

  /**
   * Ends the watch.
   */
  disconnect(): void {
    watchers.delete(this)
  }
}

/**
 * Tells how wide the column is.
 *
 * @returns Whether the names have room beside each other.
 */
export function isColumnWide(): boolean {
  return styleSheet.textContent === ROOM
}

/**
 * Counts who still watches the column.
 *
 * @returns The number of observers.
 */
export function countWatchers(): number {
  return watchers.size
}

/**
 * Gives the column another width.
 *
 * @param isWide - Whether the names have room beside each other.
 * @param draw - What the browser itself does before any script hears of it.
 */
export async function changeWidth(isWide: boolean, draw?: () => void): Promise<void> {
  styleSheet.textContent = isWide ? ROOM : ''
  draw?.()
  watchers.forEach((tell) => tell())
  await flushPromises()
}

/**
 * Puts the Tabs of every test of a file into a column.
 *
 * @param isWide - Whether the names have room beside each other when a test begins.
 */
export function useColumn(isWide: boolean): void {
  beforeEach(() => {
    vi.stubGlobal('ResizeObserver', SizeObserver)
    styleSheet.textContent = isWide ? ROOM : ''
    document.head.append(styleSheet)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    styleSheet.remove()
  })
}
