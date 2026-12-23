/**
 * Movements of an element in the window. It moves when people scroll, but also when something above it unfolds,
 * when a picture there loads late, or when a notice appears.
 *
 * @module
 */
import { onBeforeUnmount, onMounted, type ShallowRef } from 'vue'
import { listSurroundings } from '../shared/surroundings.ts'

/**
 * Lists everything that stands before an element, at every level of the page.
 *
 * @param element - Element of the page.
 * @returns The elements before it and before those around it.
 */
function listElementsBefore(element: Element): Element[] {
  return [element, ...listSurroundings(element)].flatMap((box) => {
    const siblings = [...(box.parentElement?.children ?? [])]
    return siblings.slice(0, siblings.indexOf(box))
  })
}

/**
 * Watches everything that stands before an element, also what comes there later. After a change it looks away
 * until the next picture, because other scripts may answer the same change with another one. Browsers report
 * that as an error to whoever watches.
 *
 * @param element - Element of the page.
 * @param onMove - Called when something there is new or has another size.
 * @returns A function that ends it.
 */
function watchElementsBefore(element: Element, onMove: () => void): () => void {
  const sizes = new ResizeObserver(report)
  const arrivals = new MutationObserver(watch)
  let isFirstReport = true
  let nextPicture = 0

  /**
   * Watches the elements that stand there now. The browser reports them once without a change.
   */
  function watch(): void {
    isFirstReport = true
    listElementsBefore(element).forEach((before) => sizes.observe(before))
  }

  /**
   * Answers a report of the browser.
   */
  function report(): void {
    onMove()
    if (!isFirstReport) {
      sizes.disconnect()
      nextPicture = requestAnimationFrame(watch)
    }
    isFirstReport = false
  }

  watch()
  listSurroundings(element).forEach((box) => arrivals.observe(box, { childList: true }))
  return () => {
    cancelAnimationFrame(nextPicture)
    sizes.disconnect()
    arrivals.disconnect()
  }
}

/**
 * Tells the component that is being set up whenever one of its elements may have moved in the window.
 *
 * @param element - The element.
 * @param onMove - Called after the movement.
 */
export function useMovements(
  element: Readonly<ShallowRef<HTMLElement | null>>,
  onMove: () => void,
): void {
  let stopWatching: (() => void) | undefined
  onMounted(() => {
    stopWatching = watchElementsBefore(element.value!, onMove)
    document.addEventListener('scroll', onMove, { capture: true, passive: true })
  })
  onBeforeUnmount(() => {
    stopWatching?.()
    document.removeEventListener('scroll', onMove, { capture: true })
  })
}
