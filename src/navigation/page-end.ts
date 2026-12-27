/**
 * End of the page. As soon as something on a page closes, the page may be too short for the place to which
 * it is scrolled. The browser then scrolls back, and everything moves under the pointer.
 *
 * @module
 */
import { SMALLEST_MOVE } from '../shared/held-place.ts'

/**
 * Lets the page be longer than what stands on it, until people have scrolled back to where it ends.
 *
 * @param missing - Height in pixels by which it is too short.
 */
function lengthenPage(missing: number): void {
  const { documentElement: page } = document
  const end = window.scrollY

  /**
   * Gives the page its own length again as soon as nothing moves with that.
   */
  function shortenPage(): void {
    if (window.scrollY > end) return
    page.style.removeProperty('min-block-size')
    window.removeEventListener('scroll', shortenPage)
  }

  page.style.minBlockSize = `${page.scrollHeight + missing}px`
  window.addEventListener('scroll', shortenPage, { passive: true })
}

/**
 * Scrolls the page to the place that it had before something on it has opened or closed, also if it has got
 * too short for that.
 *
 * @param place - Number of pixels above the window.
 */
export function holdPage(place: number): void {
  const target: ScrollToOptions = { top: place, behavior: 'instant' }
  window.scrollTo(target)
  const missing = place - window.scrollY
  if (missing < SMALLEST_MOVE) return
  lengthenPage(missing)
  window.scrollTo(target)
}
