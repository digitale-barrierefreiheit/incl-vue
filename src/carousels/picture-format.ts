/**
 * Format that all pictures of a carousel get, so that nothing below them moves from one to the next. It is that of the
 * widest picture.
 *
 * @module
 */
import type { Slots, VNode, VNodeArrayChildren } from 'vue'
import { listSlotNodes } from '../shared/slot-nodes.ts'
import DbfCarouselItem from './DbfCarouselItem.vue'

/**
 * Size of a picture as it stands in the HTML.
 */
interface PictureSize {
  /** Width in pixels, if it is known. */
  width: unknown
  /** Height in pixels, if it is known. */
  height: unknown
}

/**
 * Finds the format of the widest picture.
 *
 * @param sizes - Sizes of the pictures.
 * @returns Width divided by height, or `undefined` if no size is known.
 */
function findWidestFormat(sizes: PictureSize[]): number | undefined {
  const formats = sizes
    .map(({ width, height }) => Number(width) / Number(height))
    .filter((format) => format > 0)
  return formats.length > 0 ? Math.max(...formats) : undefined
}

/**
 * Lists what an app has put into an item of a carousel.
 *
 * @param item - Node of the item.
 * @returns The nodes in its slot.
 */
function listContent(item: VNode): VNode[] {
  const slots = item.children as Slots | null
  return listSlotNodes(slots?.default?.() as VNodeArrayChildren | undefined)
}

/**
 * Reads the format before the pictures stand on the page. So the server already sends it.
 *
 * @param nodes - Nodes in the slot of the carousel.
 * @returns Width divided by height, or `undefined` if the app shows its pictures through components of its own, which do
 *   not tell their size.
 */
export function readFormat(nodes: VNode[]): number | undefined {
  const items = nodes.filter(({ type }) => type === DbfCarouselItem)
  return findWidestFormat(
    items.flatMap(listContent).map(({ props }) => ({ width: props?.width, height: props?.height })),
  )
}

/**
 * Reads the format from the pictures on the page.
 *
 * @param items - Items of the carousel.
 * @returns Width divided by height, or `undefined` without pictures.
 */
export function findFormat(items: Element[]): number | undefined {
  const pictures = items
    .filter((item) => !item.matches('.card'))
    .flatMap((item) => [...item.querySelectorAll('img')])
  return findWidestFormat(
    pictures.map((picture) => ({
      width: picture.getAttribute('width'),
      height: picture.getAttribute('height'),
    })),
  )
}
