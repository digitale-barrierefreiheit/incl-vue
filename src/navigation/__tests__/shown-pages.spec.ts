/**
 * Checks which pages of a long list a pagination shows.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { listShownPages } from '../shown-pages.ts'

/**
 * Length of the longest list in these tests.
 */
const MANY_PAGES = 40

/**
 * Writes the shown pages as the manual does.
 *
 * @param page - Number of the current page.
 * @param pages - How many pages there are.
 * @returns The numbers in their order, with `…` where pages are missing.
 */
function describePages(page: number, pages: number): string {
  return listShownPages(page, pages)
    .map(({ number, followsGap }) => (followsGap ? `…, ${number}` : `${number}`))
    .join(', ')
}

describe('listShownPages', () => {
  it.each([
    [1, 12, '1, 2, …, 12'],
    [4, 12, '1, 2, 3, 4, 5, …, 12'],
    [5, 12, '1, …, 4, 5, 6, …, 12'],
    [12, 12, '1, …, 11, 12'],
  ])(
    'shows the first page, the last one, the current one and those beside it: %i of %i',
    (...sample) => {
      const [page, pages, shown] = sample
      expect(describePages(page, pages)).toBe(shown)
    },
  )

  it.each([
    [1, 4, '1, 2, 3, 4'],
    [4, 7, '1, 2, 3, 4, 5, 6, 7'],
    [9, 12, '1, …, 8, 9, 10, 11, 12'],
  ])('shows a page that would be missing alone: %i of %i', (...sample) => {
    const [page, pages, shown] = sample
    expect(describePages(page, pages)).toBe(shown)
  })

  it.each([
    [1, 2, '1, 2'],
    [2, 3, '1, 2, 3'],
  ])('shows every page of a short list: %i of %i', (...sample) => {
    const [page, pages, shown] = sample
    expect(describePages(page, pages)).toBe(shown)
  })

  it('never shows more than seven pages', () => {
    const numbers = Array.from({ length: MANY_PAGES }, (_, index) => index + 1)
    const counts = numbers.flatMap((pages) =>
      numbers.slice(0, pages).map((page) => listShownPages(page, pages).length),
    )
    expect(Math.max(...counts)).toBe(7)
  })
})
