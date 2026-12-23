/**
 * Place of a clicked title in the window. When an area above it closes by itself, everything below
 * moves up, and the title could leave the window.
 *
 * @module
 */

/**
 * Distance in pixels from which on something has moved. Browsers round the place of what has scrolled.
 */
const SMALLEST_MOVE = 1

/**
 * Measures where a title stands in the window.
 *
 * @param title - Title on the page.
 * @returns The distance to the top of the window in pixels.
 */
function measureTop(title: Element): number {
  return title.getBoundingClientRect().top
}

/**
 * Lists what stands around a title and may scroll, such as a column, a dialog and at last the page.
 *
 * @param title - Title on the page.
 * @returns The elements from the inside out.
 */
function listSurroundings(title: Element): Element[] {
  const surroundings: Element[] = []
  for (let box = title.parentElement; box; box = box.parentElement) surroundings.push(box)
  return surroundings
}

/**
 * Scrolls one of the surroundings of a title. It stays as it is where that does not move the title, such
 * as the page behind a dialog, and where it hides a part of its content, because nobody could scroll it
 * back.
 *
 * @param box - Element around the title.
 * @param title - Title on the page.
 * @param distance - How far to scroll, in pixels.
 */
function scrollBox(box: Element, title: Element, distance: number): void {
  if (getComputedStyle(box).overflowY === 'hidden') return
  const { scrollTop } = box
  const place = measureTop(title)
  box.scrollBy({ top: distance, behavior: 'instant' })
  const hasMoved = Math.abs(measureTop(title) - place) >= SMALLEST_MOVE
  if (!hasMoved) box.scrollTo({ top: scrollTop, behavior: 'instant' })
}

/**
 * Scrolls the surroundings of a title until it is back in its place, as far as they can scroll.
 *
 * @param title - Title that may have moved.
 * @param place - Its distance to the top of the window in pixels.
 */
function putBack(title: Element, place: number): void {
  for (const box of listSurroundings(title)) {
    const distance = measureTop(title) - place
    if (Math.abs(distance) < SMALLEST_MOVE) return
    scrollBox(box, title, distance)
  }
}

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
    putBack(title, place)
    bringIntoSight(title)
  })
}
