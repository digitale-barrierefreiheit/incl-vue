/**
 * Places of elements in the window of a browser.
 *
 * @module
 */
import { expect, type Locator, type Page } from '@playwright/test'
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
 * Measures how far the window is scrolled.
 *
 * @param page - Page of the test app.
 * @returns The number of pixels above the window.
 */
export function measureScroll(page: Page): Promise<number> {
  return page.evaluate(() => Math.round(window.scrollY))
}

/**
 * Scrolls the page to its end, or to a place before that.
 *
 * @param page - Page of the test app.
 * @param distance - Distance to the end in pixels.
 */
export async function scrollToEnd(page: Page, distance = 0): Promise<void> {
  await page.evaluate((fromEnd) => {
    const { scrollHeight } = document.documentElement
    window.scrollTo({ top: scrollHeight - window.innerHeight - fromEnd, behavior: 'instant' })
  }, distance)
  await waitForDrawing(page)
}

/**
 * Measures how far an element moves in the window while something happens, in every picture that the browser
 * draws. A layout that changes once more before the next picture does not count, because nobody sees it.
 *
 * @param element - Element of the page.
 * @param action - What people do.
 * @returns The largest distance in pixels from the place where the element has stood before.
 */
export async function measureMove(element: Locator, action: () => Promise<void>): Promise<number> {
  const watch = await element.evaluateHandle((node) => {
    const start = node.getBoundingClientRect().top
    const clock = document.body.appendChild(document.createElement('div'))
    const state = { clock, farthest: 0, pictures: 0 }

    /**
     * Gives the clock another width with every picture, so that its observer looks at the page right before the
     * browser draws it.
     */
    function tick(): void {
      if (!clock.isConnected) return
      clock.style.width = `${1 + (state.pictures % 2)}px`
      requestAnimationFrame(tick)
    }

    const observer = new ResizeObserver(() => {
      const distance = Math.abs(node.getBoundingClientRect().top - start)
      state.farthest = Math.max(state.farthest, distance)
      state.pictures += 1
    })
    clock.style.position = 'fixed'
    tick()
    observer.observe(clock)
    return state
  })
  await action()
  return watch.evaluate(async (state) => {
    const enough = state.pictures + 5
    while (state.pictures < enough) await new Promise((resolve) => requestAnimationFrame(resolve))
    state.clock.remove()
    return state.farthest
  })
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

/**
 * Clicks an element where it stands. The click of Playwright may scroll the page before, even if the element is in view.
 *
 * @param element - Element of the page.
 */
export async function clickInPlace(element: Locator): Promise<void> {
  const { x, y, width, height } = (await element.boundingBox())!
  await element.page().mouse.click(x + width / 2, y + height / 2)
}
