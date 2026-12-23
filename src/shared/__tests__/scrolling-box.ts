/**
 * Elements that scroll. jsdom draws no page and scrolls nothing.
 *
 * @module
 */
import { vi } from 'vitest'

/**
 * Element of the page, as far as it scrolls.
 */
interface ScrollingBox {
  /** How far it is scrolled. */
  scrollTop: number
  /** Scrolls it to a place. */
  scrollTo(options: ScrollToOptions): void
  /** Scrolls it by a distance. */
  scrollBy(options: ScrollToOptions): void
}

/**
 * Lets an element scroll as in a browser, up to its beginning.
 *
 * @param box - Element of the page.
 * @param scrollTop - How far it is scrolled.
 */
export function letScroll(box: ScrollingBox, scrollTop: number): void {
  box.scrollTop = scrollTop
  vi.spyOn(box, 'scrollTo').mockImplementation(({ top = 0 }) => {
    box.scrollTop = Math.max(top, 0)
  })
  vi.spyOn(box, 'scrollBy').mockImplementation(({ top = 0 }) => {
    box.scrollTo({ top: box.scrollTop + top })
  })
}
