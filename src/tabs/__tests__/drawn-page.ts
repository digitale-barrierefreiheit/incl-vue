/**
 * Page in a window. A browser gives every element its place below the others and scrolls the page; jsdom does
 * neither.
 *
 * @module
 */
import { flushPromises } from '@vue/test-utils'
import { beforeEach, vi } from 'vitest'
import { letScroll } from '../../shared/__tests__/scrolling-box.ts'
import { isColumnWide } from './column.ts'

/**
 * Heights of the elements that stand below one another, in a wide column and in a narrow one. A text gets
 * higher in a narrow column, and names that become links stand in rows of their own.
 */
const HEIGHTS = {
  '.tabs-list': { wide: 50, narrow: 200 },
  h3: { wide: 50, narrow: 50 },
  p: { wide: 100, narrow: 300 },
}

/**
 * Selector of these elements.
 */
const BLOCKS = Object.keys(HEIGHTS).join()

/**
 * Space below each of them.
 */
const GAP = 20

/**
 * Measures an element that stands below others.
 *
 * @param block - The element.
 * @returns Its height without the space below it.
 */
function measureHeight(block: Element): number {
  const [, height] = Object.entries(HEIGHTS).find(([selector]) => block.matches(selector))!
  return isColumnWide() ? height.wide : height.narrow
}

/**
 * Adds the heights of elements that stand below one another, and the space below each of them.
 *
 * @param blocks - The elements, of which those in a closed section need no room.
 * @returns The height of all of them.
 */
function sumHeights(blocks: Element[]): number {
  return blocks
    .filter((block) => !block.closest('[hidden]'))
    .reduce((sum, block) => sum + measureHeight(block) + GAP, 0)
}

/**
 * Gives an element its place in the window. A link stands where its paragraph does.
 *
 * @param element - Element of the page.
 * @returns Its place and its height.
 */
function drawElement(element: Element): DOMRect {
  const block = element.closest(BLOCKS)
  const blocks = [...document.querySelectorAll(BLOCKS)]
  const above = blocks.filter(
    (other) => other.compareDocumentPosition(block ?? element) & Node.DOCUMENT_POSITION_FOLLOWING,
  )
  const top = sumHeights(above) - document.documentElement.scrollTop
  const inside = blocks.filter((other) => element.contains(other))
  return new DOMRect(0, top, 0, block ? measureHeight(block) : sumHeights(inside))
}

/**
 * Tells where an element stands in the window.
 *
 * @param selector - Selector of the element.
 * @returns The distance to the top of the window.
 */
export function measurePlace(selector: string): number {
  return drawElement(document.querySelector(selector)!).top
}

/**
 * Scrolls until an element stands at a place in the window.
 *
 * @param selector - Selector of the element.
 * @param place - Distance to the top of the window.
 */
export async function scrollUntil(selector: string, place: number): Promise<void> {
  document.documentElement.scrollTop += measurePlace(selector) - place
  document.dispatchEvent(new Event('scroll'))
  await flushPromises()
}

/**
 * Draws the page of every test of a file. It stands at its top when a test begins.
 */
export function useDrawnPage(): void {
  beforeEach(() => {
    letScroll(document.documentElement, 0)
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function draw(
      this: Element,
    ) {
      return drawElement(this)
    })
  })
}
