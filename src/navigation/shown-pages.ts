/**
 * Pages of a long list that a pagination shows, because it has no room for all of them.
 *
 * @module
 */

/**
 * Page that a pagination shows.
 */
export interface ShownPage {
  /** Number of the page. */
  number: number
  /** Whether pages are missing before it. */
  followsGap: boolean
}

/**
 * Lists the pages that a pagination shows: the first one, the last one, the current one and those beside
 * it. A page that would be missing alone is there as well, because a gap would not be shorter.
 *
 * @param page - Number of the current page.
 * @param pages - How many pages there are.
 * @returns At most seven pages in their order.
 */
export function listShownPages(page: number, pages: number): ShownPage[] {
  const important = [1, page - 1, page, page + 1, pages]
  const numbers = Array.from({ length: pages }, (_, index) => index + 1).filter(
    (number) =>
      important.includes(number) ||
      (important.includes(number - 1) && important.includes(number + 1)),
  )
  return numbers.map((number, position) => ({
    number,
    followsGap: number - 1 > (numbers[position - 1] ?? 0),
  }))
}
