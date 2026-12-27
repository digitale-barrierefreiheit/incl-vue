/**
 * Modifier keys. Together with one of them, another key belongs to the browser or to the device.
 *
 * @module
 */

/**
 * Tells whether people hold a modifier key, as with Alt and the left arrow key, which lead back to the last page. The
 * Shift key does not count.
 *
 * @param press - Key that people press.
 * @returns Whether they hold Ctrl, Alt, or the key of the system beside it.
 */
export function hasModifier({ ctrlKey, altKey, metaKey }: KeyboardEvent): boolean {
  return ctrlKey || altKey || metaKey
}
