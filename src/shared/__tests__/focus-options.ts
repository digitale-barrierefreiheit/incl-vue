/**
 * Browser that knows with which options a script can move the focus. jsdom reads none of them.
 *
 * @module
 */
import { vi } from 'vitest'

/**
 * Lets the browser read the option `focusVisible`, as newer ones do.
 *
 * @returns The method with which scripts move the focus, which notes its calls.
 */
export function letBrowserReadFocusOptions(): typeof HTMLElement.prototype.focus {
  const { focus } = HTMLElement.prototype
  return vi.spyOn(HTMLElement.prototype, 'focus').mockImplementation(function (
    this: HTMLElement,
    options,
  ) {
    void options?.focusVisible
    focus.call(this)
  })
}
