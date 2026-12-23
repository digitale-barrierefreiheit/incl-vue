/**
 * Place of a clicked title in the window. When an area above it closes by itself, everything below
 * moves up, and the title could leave the window.
 *
 * @module
 */
import { holdAt, measureTop } from '../shared/held-place.ts'

/**
 * Brings a title into the part of the page that people see, which is smaller than the window after they
 * have zoomed in with two fingers.
 *
 * @param title - Title that may be out of sight.
 */
function bringIntoSight(title: Element): void {
  const { top, bottom } = title.getBoundingClientRect()
  const { offsetTop, height } = window.visualViewport ?? { offsetTop: 0, height: innerHeight }
  const isInSight = top >= offsetTop && bottom <= offsetTop + height
  if (!isInSight) title.scrollIntoView({ block: 'nearest', behavior: 'instant' })
}

/**
 * Keeps the title that someone clicks in its place in the window, or at least in sight where nothing is
 * left to scroll.
 *
 * @param event - Click on the title.
 */
export function holdTitle(event: MouseEvent): void {
  const title = event.currentTarget as HTMLElement
  const place = measureTop(title)
  requestAnimationFrame(() => {
    holdAt(title, place)
    bringIntoSight(title)
  })
}
