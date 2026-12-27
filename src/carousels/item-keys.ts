/**
 * Keys with which people move the list of a carousel.
 *
 * @module
 */
import { readRowStep } from '../shared/row-keys.ts'

/**
 * Finds the item to which a key leads.
 *
 * @param press - Key on the list.
 * @param front - Position of the item in front, from 0 on.
 * @param last - Position of the last item that can stand in front.
 * @returns Position of the item, also one before the first or behind the last, or `undefined` for a key that belongs to
 *   the browser.
 */
export function findItemByKey(
  press: KeyboardEvent,
  front: number,
  last: number,
): number | undefined {
  switch (readRowStep(press)) {
    case 'next':
      return front + 1
    case 'previous':
      return front - 1
    case 'first':
      return 0
    case 'last':
      return last
    default:
      return undefined
  }
}
