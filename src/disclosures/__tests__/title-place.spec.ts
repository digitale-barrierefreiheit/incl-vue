/**
 * Checks where a clicked title of an accordion stands after an area above it has closed.
 *
 * @module
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { letScroll } from '../../shared/__tests__/scrolling-box.ts'
import { holdTitle } from '../title-place.ts'

/**
 * Place of the title in the window before the click.
 */
const PLACE = 300

/**
 * Height of the area above the title, which closes with the click.
 */
const AREA_HEIGHT = 500

/**
 * Clicks the title and waits until everything has found its place.
 *
 * @param scrollTop - How far the page is scrolled before the click.
 * @returns Where the title stands then, and the elements that were brought into view.
 */
async function clickTitle(scrollTop: number) {
  document.body.innerHTML = '<h2>Titel</h2>'
  const [title, page] = [document.querySelector('h2')!, document.documentElement]
  letScroll(page, scrollTop)
  const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView')
  let closedHeight = 0
  title.getBoundingClientRect = () =>
    new DOMRect(0, PLACE - closedHeight + scrollTop - page.scrollTop, 0, 52)
  title.addEventListener('click', holdTitle)
  title.click()
  closedHeight = AREA_HEIGHT
  await new Promise((resolve) => requestAnimationFrame(resolve))
  return {
    place: title.getBoundingClientRect().top,
    broughtIntoView: scrollIntoView.mock.contexts.map((element) => (element as Element).tagName),
  }
}

describe('holdTitle', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    document.body.innerHTML = ''
  })

  it('scrolls until the title stands where it was', async () => {
    expect(await clickTitle(2000)).toEqual({ place: PLACE, broughtIntoView: [] })
  })

  it('brings the title into view where nothing is left to scroll', async () => {
    expect(await clickTitle(100)).toEqual({ place: -100, broughtIntoView: ['H2'] })
    expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({
      block: 'nearest',
      behavior: 'instant',
    })
  })

  it.each([
    ['above', { offsetTop: 250, height: 200 }],
    ['below', { offsetTop: 0, height: 200 }],
  ])(
    'brings a title into view that stands %s what people see after they have zoomed in',
    async (_place, visiblePart) => {
      expect((await clickTitle(400)).broughtIntoView).toEqual([])
      vi.stubGlobal('visualViewport', visiblePart)
      expect((await clickTitle(400)).broughtIntoView).toEqual(['H2'])
    },
  )
})
