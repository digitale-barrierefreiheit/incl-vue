/**
 * Places of the items in the list of a carousel, in pixels as the browser has drawn them.
 *
 * @module
 */

/**
 * Tells how far the list has to scroll until an item stands at its start.
 *
 * @param items - All items of the list.
 * @param position - Position of the item, from 0 on.
 * @returns The distance, which is negative in a text from right to left, or 0 without such an item.
 */
export function measurePlace(items: HTMLElement[], position: number): number {
  return (items[position]?.offsetLeft ?? 0) - (items[0]?.offsetLeft ?? 0)
}

/**
 * Counts the items that have room beside each other: one picture, or up to three cards.
 *
 * @param list - List of the carousel.
 * @param items - All items of the list.
 * @returns Their number, at least 1.
 */
export function countInView(list: HTMLElement, items: HTMLElement[]): number {
  const whole = items.filter((item, position) => {
    const end = Math.abs(measurePlace(items, position)) + item.offsetWidth
    return end <= list.clientWidth + 1
  })
  return Math.max(whole.length, 1)
}

/**
 * Finds the item that stands closest to the start of the list.
 *
 * @param list - List of the carousel.
 * @param items - All items of the list.
 * @returns Position of the item, from 0 on.
 */
export function findNearest(list: HTMLElement, items: HTMLElement[]): number {
  const distances = items.map((_, position) =>
    Math.abs(list.scrollLeft - measurePlace(items, position)),
  )
  return Math.max(distances.indexOf(Math.min(...distances)), 0)
}
