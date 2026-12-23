/**
 * Checks that an element comes back to its place in the window, whatever scrolls around it.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { holdAt } from '../held-place.ts'
import { letScroll } from './scrolling-box.ts'

/**
 * Place in the window that the element shall have.
 */
const PLACE = 300

/**
 * Page with an element in a box, such as a column or a dialog, after the element has moved up.
 */
interface Scene {
  /** How far the box is scrolled. */
  box: number
  /** How far the page is scrolled. */
  page: number
  /** How far the element has moved up. */
  distance?: number
  /** Whether the box stays in its place while the page scrolls, as a dialog does. */
  isFixed?: boolean
  /** Style of the box. */
  style?: string
}

/**
 * Holds the element in its place.
 *
 * @param scene - The page before that.
 * @returns Where the element stands, and how far the box and the page are scrolled then.
 */
function hold(scene: Scene) {
  const { distance = 500, isFixed = false, style = '' } = scene
  const page = document.documentElement
  const box = document.createElement('div')
  const element = document.createElement('p')
  box.setAttribute('style', style)
  box.append(element)
  document.body.replaceChildren(box)
  letScroll(box, scene.box)
  letScroll(page, scene.page)
  element.getBoundingClientRect = () => {
    const [byBox, byPage] = [scene.box - box.scrollTop, scene.page - page.scrollTop]
    return new DOMRect(0, PLACE - distance + byBox + (isFixed ? 0 : byPage), 0, 20)
  }
  holdAt(element, PLACE)
  return {
    place: element.getBoundingClientRect().top,
    box: box.scrollTop,
    page: page.scrollTop,
  }
}

describe('holdAt', () => {
  it('scrolls the page until the element stands in its place', () => {
    expect(hold({ box: 0, page: 2000 })).toEqual({ place: PLACE, box: 0, page: 1500 })
  })

  it('scrolls a column that scrolls by itself, and leaves the page where it is', () => {
    expect(hold({ box: 800, page: 2000 })).toEqual({ place: PLACE, box: 300, page: 2000 })
  })

  it('scrolls the page as far as the column cannot scroll', () => {
    expect(hold({ box: 200, page: 2000 })).toEqual({ place: PLACE, box: 0, page: 1700 })
  })

  it('leaves the page behind a dialog where it is', () => {
    expect(hold({ box: 200, page: 2000, isFixed: true })).toEqual({ place: 0, box: 0, page: 2000 })
  })

  it('does not scroll what hides a part of its content, because nobody could scroll it back', () => {
    const scene = { box: 800, page: 2000, style: 'overflow-y: hidden' }
    expect(hold(scene)).toEqual({ place: PLACE, box: 800, page: 1500 })
  })

  it('leaves everything where it is if the element has not moved', () => {
    const scene = { box: 800, page: 2000, distance: 0 }
    expect(hold(scene)).toEqual({ place: PLACE, box: 800, page: 2000 })
  })
})
