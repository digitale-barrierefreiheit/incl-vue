/**
 * What popovers need besides the browser, which opens and closes them. The rules are those of the script that the
 * manual shows for websites without Vue.
 *
 * @module
 */
import { onBeforeUnmount, onMounted, type ShallowRef } from 'vue'
import { ignoreDoubleClicks } from '../shared/double-clicks.ts'
import { keepFitted } from './popover-room.ts'

/**
 * Closes a popover as soon as the focus leaves it and its button. It could cover what has the focus then.
 *
 * @param popover - Popover that is about to open. Its button stands directly before it.
 * @param closed - Signal that comes when the popover closes.
 */
function closeWithoutFocus(popover: HTMLElement, closed: AbortSignal): void {
  const button = popover.previousElementSibling!
  document.addEventListener(
    'focusin',
    ({ target }) => {
      if (!button.contains(target as Node) && !popover.contains(target as Node))
        popover.hidePopover()
    },
    { signal: closed },
  )
}

/**
 * Tells whether a popover is open.
 *
 * @param popover - Popover on the page.
 * @returns Whether the browser shows it.
 */
export function isPopoverOpen(popover: HTMLElement): boolean {
  return popover.matches(':popover-open')
}

/**
 * Takes care of a popover of the component that is being set up as long as it is open: it stays in its room beside its
 * button, closes when the focus leaves, and a double click counts once. That holds too for a popover that people have
 * opened before the scripts of the page have arrived.
 *
 * @param surface - The popover. Its button stands directly before it.
 * @returns What the popover has to call when the browser announces a change (`beforetoggle`). Many browsers show it before
 *   they tell that it has changed.
 */
export function usePopover(
  surface: Readonly<ShallowRef<HTMLElement | null>>,
): (change: ToggleEvent) => void {
  /**
   * What tells that the popover closes, as long as it is open.
   */
  let closing: AbortController | undefined

  /**
   * Begins to take care of the popover.
   */
  function begin(): void {
    const { signal } = (closing = new AbortController())
    keepFitted(surface.value!, signal)
    closeWithoutFocus(surface.value!, signal)
    ignoreDoubleClicks(signal)
  }

  onMounted(() => isPopoverOpen(surface.value!) && begin())
  onBeforeUnmount(() => closing?.abort())

  return ({ newState }) => {
    closing?.abort()
    if (newState === 'open') begin()
  }
}
