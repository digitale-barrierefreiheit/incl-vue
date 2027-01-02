/**
 * Pictures that a browser draws of a page. jsdom draws nothing, but counts the frames.
 *
 * @module
 */
import { flushPromises } from '@vue/test-utils'

/**
 * Waits until the page has changed and the browser would have drawn it. By then the router has scrolled, too, which Nuxt
 * does one frame after a page stands there.
 */
export async function waitForDrawing(): Promise<void> {
  await flushPromises()
  for (let frame = 0; frame < 3; frame++) await new Promise(requestAnimationFrame)
}
