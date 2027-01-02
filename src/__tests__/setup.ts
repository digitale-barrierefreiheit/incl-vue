/**
 * Prepares every test: examples leave the page after their test, then a test that has set the clock itself gets the real
 * time back, the history of the browser forgets what a component has noted there, and a warning that no test expects lets
 * the test fail.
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
   * Ends the watch of a single element.
   */
  unobserve = standIn

  /**
   * Ends the watch.
   */
  disconnect = standIn
}

/**
 * Stands in for the boxes in which a browser draws an element.
 *
 * @returns One box, or none for an element that is not to be seen.
 */
function drawBoxes(this: Element): DOMRect[] {
  const isDrawn = this.isConnected && !this.closest('[hidden], dialog:not([open])')
  return isDrawn ? [this.getBoundingClientRect()] : []
}

/**
 * Stands in for the width of an element: one pixel for text that only screen readers get, none for everything else.
 */
const WIDTH: PropertyDescriptor & ThisType<HTMLElement> = {
  configurable: true,
  get() {
    return this.matches('.visually-hidden') && drawBoxes.call(this).length > 0 ? 1 : 0
  },
}

/**
 * Stands in for the text that a page shows: all of it, because nothing is hidden without styles.
 */
const SHOWN_TEXT: PropertyDescriptor & ThisType<HTMLElement> = {
  configurable: true,
  get() {
    return this.textContent
  },
}

/**
 * Stands in for the property that takes an element with everything in it out of reach.
 */
const INERT: PropertyDescriptor & ThisType<HTMLElement> = {
  configurable: true,
  get() {
    return this.hasAttribute('inert')
  },
  set(isInert: boolean) {
    this.toggleAttribute('inert', isInert)
  },
}

Object.assign(Element.prototype, {
  getClientRects: drawBoxes,
  scrollIntoView: standIn,
  scrollBy: standIn,
  scrollTo: standIn,
})
Object.assign(Range.prototype, {
  getClientRects: () => [],
  getBoundingClientRect: () => new DOMRect(),
})

/**
 * Stands in for the part of the page that people see: all of the window.
 */
const VISIBLE_PART = {
  offsetTop: 0,
  offsetLeft: 0,
  width: innerWidth,
  height: innerHeight,
  scale: 1,
}

Object.defineProperties(HTMLElement.prototype, {
  inert: INERT,
  innerText: SHOWN_TEXT,
  offsetWidth: WIDTH,
})
Object.assign(document, { elementFromPoint: () => null })
Object.assign(window, {
  scrollBy: standIn,
  scrollTo: standIn,
  ResizeObserver: SizeObserver,
  visualViewport: Object.assign(new EventTarget(), VISIBLE_PART),
})

afterEach(() => {
  if (vi.isFakeTimers()) vi.runAllTimers()
  vi.useRealTimers()
  window.history.replaceState(null, '')
})

enableAutoUnmount(afterEach)

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
})

afterEach(() => {
  expect(console.warn).not.toHaveBeenCalled()
  vi.restoreAllMocks()
})
