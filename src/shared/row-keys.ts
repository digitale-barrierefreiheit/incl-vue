/**
 * Keys with which people go along a row, such as the names of tabs or the items of a carousel.
 *
 * @module
 */
import { hasModifier } from './modifier-keys.ts'

/**
 * Step along a row, in the direction in which people read.
 */
export type RowStep = 'next' | 'previous' | 'first' | 'last'

/**
 * Finds out which step along a row a key means. The arrow keys follow the direction of the text.
 *
 * @param press - Key on the row or on something in it.
 * @returns The step, or `undefined` for a key that belongs to the browser.
 */
export function readRowStep(press: KeyboardEvent): RowStep | undefined {
  if (hasModifier(press)) return undefined
  const { direction } = getComputedStyle(press.currentTarget as Element)
  switch (press.key) {
    case 'ArrowRight':
      return direction === 'rtl' ? 'previous' : 'next'
    case 'ArrowLeft':
      return direction === 'rtl' ? 'next' : 'previous'
    case 'Home':
      return 'first'
    case 'End':
      return 'last'
    default:
      return undefined
  }
}
