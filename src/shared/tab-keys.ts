/**
 * Keys with which people choose a tab.
 *
 * @module
 */
import { hasModifier } from './modifier-keys.ts'
import { readRowStep } from './row-keys.ts'

/**
 * Finds the tab that a key chooses. The arrow keys go round at both ends of the row.
 *
 * @param press - Key on a tab.
 * @param position - Place of this tab in the row, from 0 on.
 * @param count - Number of tabs in the row.
 * @returns Place of the chosen tab, or `undefined` for a key that belongs to the browser.
 */
export function findTabByKey(
  press: KeyboardEvent,
  position: number,
  count: number,
): number | undefined {
  if (press.key === ' ' && !hasModifier(press)) return position
  switch (readRowStep(press)) {
    case 'next':
      return (position + 1) % count
    case 'previous':
      return (position + count - 1) % count
    case 'first':
      return 0
    case 'last':
      return count - 1
    default:
      return undefined
  }
}
