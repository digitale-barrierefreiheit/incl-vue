/**
 * Reads the names that components show as tooltips.
 *
 * @module
 */
import { vi } from 'vitest'

/**
 * Rests with the pointer on a control and reads the name that shows then. The group of tests needs the stand-in for
 * popovers.
 *
 * @param control - Control on the page.
 * @returns The name, or `undefined` if none shows.
 */
export function readTooltip(control: Element): string | undefined {
  if (!vi.isFakeTimers()) vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  control.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse' }))
  vi.runAllTimers()
  return document.querySelector('.tooltip')?.textContent
}
