/**
 * Checks where a clicked title of an accordion stands after an area above it has closed, whatever scrolls
 * around it.
 *
 * @module
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { holdTitle } from '../title-place.ts'

/**
 * Place of the title in the window before the click.
 */
const PLACE = 300

/**
 * Page with a title in a box, such as a column or a dialog.
 */
interface Scene {
  /** How far the box is scrolled. */
  box: number
  /** How far the page is scrolled. */
  page: number
  /** Whether the box stays in its place while the page scrolls, as a dialog does. */
  isFixed?: boolean
  /** Style of the box. */
  style?: string
  /** Height of the area above the title, which closes with the click. */
  areaHeight?: number
}

/**
 * Element of the page, as far as it scrolls.
 */
interface ScrollingBox {
  /** How far it is scrolled. */
  scrollTop: number
  /** Scrolls it to a place. */
  scrollTo(options: ScrollToOptions): void
  /** Scrolls it by a distance. */
  scrollBy(options: ScrollToOptions): void
}

/**
 * Lets an element scroll as in a browser, up to its beginning.
 *
 * @param box - Element of the page.
 * @param scrollTop - How far it is scrolled.
 */
function letScroll(box: ScrollingBox, scrollTop: number): void {
  box.scrollTop = scrollTop
  vi.spyOn(box, 'scrollTo').mockImplementation(({ top = 0 }) => {
    box.scrollTop = Math.max(top, 0)
  })
  vi.spyOn(box, 'scrollBy').mockImplementation(({ top = 0 }) => {
    box.scrollTo({ top: box.scrollTop + top })
  })
}

/**
 * Clicks the title and waits until everything has found its place.
 *
 * @param scene - The page before the click.
 * @returns Where the title stands, how far the box and the page are scrolled then, and the elements that
 * were brought into view.
 */
async function clickTitle(scene: Scene) {
  const { isFixed = false, style = '', areaHeight = 500 } = scene
  document.body.innerHTML = `<div style="${style}"><h2>Titel</h2></div>`
  const [title, box, page] = [
    document.querySelector('h2')!,
    document.querySelector('div')!,
    document.documentElement,
  ]
  letScroll(box, scene.box)
  letScroll(page, scene.page)
  const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView')
  let closedHeight = 0
  title.getBoundingClientRect = () => {
    const [byBox, byPage] = [scene.box - box.scrollTop, scene.page - page.scrollTop]
    return new DOMRect(0, PLACE - closedHeight + byBox + (isFixed ? 0 : byPage), 0, 52)
  }
  title.addEventListener('click', holdTitle)
  title.click()
  closedHeight = areaHeight
  await new Promise((resolve) => requestAnimationFrame(resolve))
  return {
    place: title.getBoundingClientRect().top,
    box: box.scrollTop,
    page: page.scrollTop,
    broughtIntoView: scrollIntoView.mock.contexts.map((element) => (element as Element).tagName),
  }
}

describe('holdTitle', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    document.body.innerHTML = ''
  })

  it('scrolls the page until the title stands where it was', async () => {
    expect(await clickTitle({ box: 0, page: 2000 })).toEqual({
      place: PLACE,
      box: 0,
      page: 1500,
      broughtIntoView: [],
    })
  })

  it('scrolls a column that scrolls by itself, and leaves the page where it is', async () => {
    const { place, box, page } = await clickTitle({ box: 800, page: 2000 })
    expect({ place, box, page }).toEqual({ place: PLACE, box: 300, page: 2000 })
  })

  it('scrolls the page as far as the column cannot scroll', async () => {
    const { place, box, page } = await clickTitle({ box: 200, page: 2000 })
    expect({ place, box, page }).toEqual({ place: PLACE, box: 0, page: 1700 })
  })

  it('leaves the page behind a dialog where it is', async () => {
    const { place, box, page } = await clickTitle({ box: 200, page: 2000, isFixed: true })
    expect({ place, box, page }).toEqual({ place: 0, box: 0, page: 2000 })
  })

  it('does not scroll what hides a part of its content, because nobody could scroll it back', async () => {
    const { place, box, page } = await clickTitle({
      box: 800,
      page: 2000,
      style: 'overflow-y: hidden',
    })
    expect({ place, box, page }).toEqual({ place: PLACE, box: 800, page: 1500 })
  })

  it('leaves everything where it is if no area above has closed', async () => {
    expect(await clickTitle({ box: 800, page: 2000, areaHeight: 0 })).toEqual({
      place: PLACE,
      box: 800,
      page: 2000,
      broughtIntoView: [],
    })
  })

  it('brings the title into view where nothing is left to scroll', async () => {
    const { place, broughtIntoView } = await clickTitle({ box: 0, page: 100 })
    expect(place).toBe(-100)
    expect(broughtIntoView).toEqual(['H2'])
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
      const scene = { box: 0, page: 400 }
      expect((await clickTitle(scene)).broughtIntoView).toEqual([])
      vi.stubGlobal('visualViewport', visiblePart)
      expect((await clickTitle(scene)).broughtIntoView).toEqual(['H2'])
    },
  )
})
