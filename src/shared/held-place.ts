/**
 * Place of an element in the window, which it keeps although everything around it moves.
 *
 * @module
 */
import { listSurroundings } from './surroundings.ts'

/**
 * Distance in pixels from which on something has moved. Browsers round the place of what has scrolled.
 */
export const SMALLEST_MOVE = 1

/**
 * Measures where an element stands in the window.
 *
 * @param element - Element on the page.
 * @returns The distance to the top of the window in pixels.
 */
export function measureTop(element: Element): number {
  return element.getBoundingClientRect().top
}

/**
 * Scrolls one of the surroundings of an element. It stays as it is where that does not move the element,
 * such as the page behind a dialog, and where it hides a part of its content, because nobody could scroll
 * it back.
 *
 * @param box - One of the surroundings.
 * @param element - Element on the page.
 * @param distance - How far to scroll, in pixels.
 */
function scrollBox(box: Element, element: Element, distance: number): void {
  if (getComputedStyle(box).overflowY === 'hidden') return
  const { scrollTop } = box
  const place = measureTop(element)
  box.scrollBy({ top: distance, behavior: 'instant' })
  const hasMoved = Math.abs(measureTop(element) - place) >= SMALLEST_MOVE
  if (!hasMoved) box.scrollTo({ top: scrollTop, behavior: 'instant' })
}

/**
 * Scrolls the surroundings of an element until it stands in its place, as far as they can scroll.
 *
 * @param element - Element that may have moved.
 * @param place - Distance to the top of the window in pixels that it shall have.
 */
export function holdAt(element: Element, place: number): void {
  for (const box of listSurroundings(element)) {
    const distance = measureTop(element) - place
    if (Math.abs(distance) < SMALLEST_MOVE) return
    scrollBox(box, element, distance)
  }
}
