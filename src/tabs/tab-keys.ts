/**
 * Keys with which people choose a tab.
 *
 * @module
 */

/**
 * Finds the tab that a key chooses. The arrow keys follow the direction of the text and go round at both
 * ends.
 *
 * @param event - Key on a tab.
 * @param position - Place of this tab in the row, from 0 on.
 * @param count - Number of tabs in the row.
 * @returns Place of the chosen tab, or `undefined` for a key that belongs to the browser.
 */
export function findTabByKey(
  { key, currentTarget, ctrlKey, metaKey, altKey }: KeyboardEvent,
  position: number,
  count: number,
): number | undefined {
  if (ctrlKey || metaKey || altKey) return undefined
  const { direction } = getComputedStyle(currentTarget as Element)
  const [next, previous] =
    direction === 'rtl' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft']
  switch (key) {
    case next:
      return (position + 1) % count
    case previous:
      return (position + count - 1) % count
    case 'Home':
      return 0
    case 'End':
      return count - 1
    case ' ':
      return position
    default:
      return undefined
  }
}
