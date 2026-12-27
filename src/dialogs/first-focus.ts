/**
 * Decides where the focus goes as a dialog opens. The browser would take the first control, which can be the cross in its
 * corner.
 *
 * @module
 */
import { bringIntoView } from '../shared/bring-into-view.ts'
import { focusText } from '../shared/text-focus.ts'
import { findFirstField } from './dialog-fields.ts'

/**
 * Lets a dialog open with the focus on its first field, or on its last button without one. If something in it already
 * has the attribute `autofocus`, that stays the first.
 *
 * @param dialog - Dialog that is about to open.
 * @param closed - Signal that comes when it closes. The next time another choice may be the first.
 */
export function chooseFirstFocus(dialog: HTMLElement, closed: AbortSignal): void {
  if (dialog.querySelector('[autofocus]')) return
  const first = findFirstField(dialog) ?? dialog.querySelector('.actions > :last-child')
  first?.setAttribute('autofocus', '')
  closed.addEventListener('abort', () => first?.removeAttribute('autofocus'))
}

/**
 * Lets people see the title of a dialog that has just opened, together with what has the focus. If the window is too low
 * for both, or people have zoomed in with two fingers, the title gets the focus.
 *
 * @param dialog - Dialog that is open.
 */
export function showTitle(dialog: HTMLElement): void {
  const title = dialog.querySelector<HTMLElement>('.dialog-title')!
  const { top } = title.getBoundingClientRect()
  const { bottom } = document.activeElement!.getBoundingClientRect()
  const room = Math.min(dialog.clientHeight, window.visualViewport!.height)
  if (bottom - top > room) {
    focusText(title, { preventScroll: true })
    dialog.scrollTop = 0
  }
  bringIntoView(title)
}
