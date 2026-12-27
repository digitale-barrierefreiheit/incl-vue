/**
 * Numbers of the items in a carousel, in the words of the manual.
 *
 * @module
 */

/**
 * Says which items are in view, such as „Bild 2 von 5“, or „2 bis 4 von 5“ for several cards.
 *
 * @param itemLabel - Word for one item, such as „Bild“.
 * @param front - Position of the first item in view, from 0 on.
 * @param inView - Number of items in view.
 * @param total - Number of all items.
 * @returns The words.
 */
export function numberItems(
  itemLabel: string,
  front: number,
  inView: number,
  total: number,
): string {
  const numbers =
    inView > 1 ? `${front + 1} bis ${front + inView}` : `${itemLabel} ${String(front + 1)}`
  return `${numbers} von ${total}`
}
