/**
 * Articles of the test app, more than a list shows on one page.
 *
 * @module
 */

/**
 * How many articles there are.
 */
export const ARTICLES = 112

/**
 * How many articles stand on one page of the list.
 */
const ARTICLES_ON_PAGE = 10

/**
 * How many pages the list has.
 */
export const PAGES = Math.ceil(ARTICLES / ARTICLES_ON_PAGE)

/**
 * Page of the list that takes a moment until it has its articles.
 */
export const LATE_PAGE = 7

/**
 * Reads the number of a page from the address of the list.
 *
 * @param number - Number in the address, as the router gives it.
 * @returns The number, or that of the first page if the list has no such page.
 */
export function findPage(number: unknown): number {
  const page = Number(number)
  return Number.isInteger(page) && page >= 1 && page <= PAGES ? page : 1
}

/**
 * Lists the articles on a page of the list.
 *
 * @param page - Number of the page.
 * @returns Numbers of the articles.
 */
export function listArticles(page: number): number[] {
  const first = (page - 1) * ARTICLES_ON_PAGE + 1
  return Array.from({ length: ARTICLES_ON_PAGE }, (_, index) => first + index).filter(
    (article) => article <= ARTICLES,
  )
}
