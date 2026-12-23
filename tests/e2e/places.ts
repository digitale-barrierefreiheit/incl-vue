/**
 * Places of elements in the window of a browser.
 *
 * @module
 */
import { expect, type Locator } from '@playwright/test'
import { waitForDrawing } from './pages.ts'

/**
 * Measures where an element stands in the window.
 *
 * @param element - Element of the page.
 * @returns The distance to the top of the window in pixels.
 */
export async function measureTop(element: Locator): Promise<number> {
  return Math.round((await element.boundingBox())!.y)
}

/**
 * Expects that an element stands at a place in the window, apart from two pixels: browsers round the place of
 * whatever has scrolled, each in its own way.
 *
 * @param element - Element of the page.
 * @param top - Distance to the top of the window in pixels.
 */
export async function expectTop(element: Locator, top: number): Promise<void> {
  expect(Math.abs((await measureTop(element)) - top)).toBeLessThanOrEqual(2)
}

/**
 * Scrolls the page until an element stands at a place in the window.
 *
 * @param element - Element of the page.
 * @param top - Distance to the top of the window in pixels.
 */
export async function scrollUntil(element: Locator, top: number): Promise<void> {
  await element.evaluate((node, place) => {
    window.scrollBy({ top: node.getBoundingClientRect().top - place, behavior: 'instant' })
  }, top)
  await waitForDrawing(element.page())
  await expectTop(element, top)
}
