/**
 * Gray buttons of a bar, which can do nothing for now. They stay in their place and keep the focus. Once people press
 * one, a popover says why.
 *
 * @module
 */
import type { SpokenLine } from '../shared/spoken-line.ts'
import { placeReason } from './reason-place.ts'

/**
 * Popovers with reasons.
 */
const REASONS = '.popover-reason'

/**
 * Finds the gray button that people press.
 *
 * @param target - What they press.
 * @returns The button, or the input of a toggle button; `null` for everything else.
 */
function findGrayButton(target: EventTarget | null): HTMLElement | null {
  return target instanceof Element ? target.closest<HTMLElement>('[aria-disabled="true"]') : null
}

/**
 * Finds the popover that says why a button is gray.
 *
 * @param button - The button.
 * @returns The popover, or `undefined` if the reason stands somewhere else on the page.
 */
function findReason(button: HTMLElement): HTMLElement | undefined {
  const ids = button.getAttribute('aria-describedby')?.split(' ') ?? []
  const descriptions = ids.map((id) => document.getElementById(id))
  return descriptions.find((description) => description?.matches(REASONS)) ?? undefined
}

/**
 * Lets the gray buttons of a bar say why they do nothing, also to screen readers, and lets nothing else happen when
 * people press them. The reason goes as soon as they go on: with a click, with a letter or with the focus, because it
 * could cover what they need next.
 *
 * @param bar - Bar with buttons.
 * @param line - Its line for screen readers.
 * @param end - Signal that comes when the bar leaves the page.
 */
export function explainGrayButtons(bar: HTMLElement, line: SpokenLine, end: AbortSignal): void {
  /**
   * Reason that people see now.
   */
  let shown: HTMLElement | undefined

  /**
   * Shows why a button is gray.
   *
   * @param button - The button.
   */
  function showReason(button: HTMLElement): void {
    const reason = findReason(button)
    if (!reason) return
    placeReason(reason, button)
    if (reason !== shown) reason.showPopover({ source: button })
    shown = reason
    line.say(reason.textContent.trim())
  }

  /**
   * Hides the reason that people see.
   */
  function hideReason(): void {
    shown?.hidePopover()
  }

  /**
   * Answers a click on a gray button. Any other one hides the reason.
   *
   * @param click - Click anywhere on the page.
   */
  function answerClick(click: MouseEvent): void {
    const button = findGrayButton(click.target)
    if (!button || !bar.contains(button)) {
      hideReason()
      return
    }
    click.preventDefault()
    click.stopImmediatePropagation()
    showReason(button)
  }

  /**
   * Takes back what the line says when the reason goes.
   *
   * @param change - Change of a popover in the bar.
   */
  function followReason({ target, newState }: ToggleEvent): void {
    if (target !== shown || newState === 'open') return
    shown = undefined
    line.clear()
  }

  const options = { capture: true, signal: end }
  document.addEventListener('click', answerClick, options)
  document.addEventListener('input', hideReason, options)
  bar.addEventListener('beforetoggle', followReason, options)
}
