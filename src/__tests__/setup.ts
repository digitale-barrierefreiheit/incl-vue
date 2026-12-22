/**
 * Prepares every test: examples leave the page after their test, and a warning that no test expects
 * lets the test fail.
 *
 * @module
 */
import { enableAutoUnmount } from '@vue/test-utils'
import { afterEach, beforeEach, expect, vi } from 'vitest'

/**
 * Stands in for scrolling, which jsdom does not know because it draws no page.
 *
 * @returns Nothing, as in a browser.
 */
Element.prototype.scrollIntoView = () => undefined

enableAutoUnmount(afterEach)

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
})

afterEach(() => {
  expect(console.warn).not.toHaveBeenCalled()
  vi.restoreAllMocks()
})
