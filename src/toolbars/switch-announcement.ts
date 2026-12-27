/**
 * Tells screen readers whether a toggle button of a bar is on. They say that by themselves only if the button has the
 * focus, and not while it stays in a text.
 *
 * @module
 */
import type { SpokenLine } from '../shared/spoken-line.ts'
import { isWriting } from '../shared/texts.ts'

/**
 * Lets the line of a bar say every change of its toggle buttons while people write.
 *
 * @param bar - Bar with buttons.
 * @param line - Its line for screen readers.
 * @param end - Signal that comes when the bar leaves the page.
 */
export function announceSwitches(bar: HTMLElement, line: SpokenLine, end: AbortSignal): void {
  /**
   * Says whether a toggle button is on.
   *
   * @param change - Change of a control in the bar.
   */
  function announce({ target }: Event): void {
    if (!(target instanceof HTMLInputElement) || !isWriting()) return
    const words = target.labels![0]!.textContent.trim()
    line.say(`„${words}“ ist ${target.checked ? 'eingeschaltet' : 'ausgeschaltet'}.`)
  }

  bar.addEventListener('change', announce, { signal: end })
}
