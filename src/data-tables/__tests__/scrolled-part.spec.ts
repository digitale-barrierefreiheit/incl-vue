/**
 * Checks where a data table stands: on a page that scrolls as a whole, or in a part that scrolls by itself.
 *
 * @module
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { isInScrolledPart } from '../scrolled-part.ts'

/**
 * Asks about an element on a page.
 *
 * @param html - Page with an element whose id is `table`. Each `data-overflow` is an overflow in its styles.
 * @param overflow - Overflow of `<html>` and of `<body>`.
 * @returns Whether a part of the page scrolls the element.
 */
function askAbout(html: string, [root, body]: [string, string] = ['visible', 'visible']): boolean {
  document.body.innerHTML = html
  vi.stubGlobal('getComputedStyle', (element: Element) => {
    if (element === document.documentElement) return { overflowY: root }
    if (element === document.body) return { overflowY: body }
    return { overflowY: element.getAttribute('data-overflow') ?? 'visible' }
  })
  return isInScrolledPart(document.getElementById('table')!)
}

describe('isInScrolledPart', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    document.body.innerHTML = ''
  })

  it('says no on a page that scrolls as a whole', () => {
    expect(askAbout('<main><div id="table"></div></main>')).toBe(false)
  })

  it.each(['auto', 'scroll', 'hidden'])('says yes in a part with the overflow %s', (overflow) => {
    expect(
      askAbout(`<main data-overflow="${overflow}"><div><div id="table"></div></div></main>`),
    ).toBe(true)
  })

  it('does not mind a part that only cuts off what does not fit', () => {
    expect(askAbout('<main data-overflow="clip"><div id="table"></div></main>')).toBe(false)
  })

  it('does not mind an overflow of the table itself or of its neighbors', () => {
    expect(
      askAbout('<nav data-overflow="auto"></nav><div id="table" data-overflow="auto"></div>'),
    ).toBe(false)
  })

  it('takes the overflow of the body for that of the page, unless the page has its own', () => {
    const page = '<div id="table"></div>'
    expect(askAbout(page, ['visible', 'auto'])).toBe(false)
    expect(askAbout(page, ['auto', 'visible'])).toBe(false)
    expect(askAbout(page, ['auto', 'auto'])).toBe(true)
  })
})
