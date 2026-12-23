/**
 * Prepares every test: examples leave the page after their test, and a warning that no test expects
 * lets the test fail.
 *
 * @module
 */
import { enableAutoUnmount } from '@vue/test-utils'
import { afterEach, beforeEach, expect, vi } from 'vitest'

/**
 * Stands in for what jsdom does not know because it draws no page.
 */
const standIn = (): void => undefined

/**
 * Stands in for what tells the size of elements.
 */
class SizeObserver {
  /**
   * Begins to watch an element.
   */
  observe = standIn

  /**
   * Ends the watch.
   */
  disconnect = standIn
}

Object.assign(Element.prototype, { scrollIntoView: standIn, scrollBy: standIn, scrollTo: standIn })
Object.assign(window, { ResizeObserver: SizeObserver })

enableAutoUnmount(afterEach)

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
})

afterEach(() => {
  expect(console.warn).not.toHaveBeenCalled()
  vi.restoreAllMocks()
})
