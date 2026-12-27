/**
 * Parts of a page that scroll by themselves, such as a column beside a navigation that stays in view.
 *
 * @module
 */
import { listSurroundings } from '../shared/surroundings.ts'

/**
 * Tells whether an element holds what sticks to an edge inside of it. One that hides what does not fit does so, too,
 * although it does not scroll.
 *
 * @param element - Element of the page.
 * @returns Whether it has an overflow of its own.
 */
function hasOverflow(element: Element): boolean {
  return !/visible|clip/.test(getComputedStyle(element).overflowY)
}

/**
 * Tells whether an element stands in a part of the page that scrolls by itself. The overflow of `<body>` belongs to the
 * whole page, unless `<html>` has one, too.
 *
 * @param element - Element of the page.
 * @returns Whether something else than the whole page scrolls it.
 */
export function isInScrolledPart(element: Element): boolean {
  const { body, documentElement } = document
  const isPageScrolled = !hasOverflow(documentElement)
  return listSurroundings(element).some(
    (part) => part !== documentElement && hasOverflow(part) && !(part === body && isPageScrolled),
  )
}
