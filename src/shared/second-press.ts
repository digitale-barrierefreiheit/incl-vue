/**
 * Second presses: the second click of a double click, and an Enter key that people hold. If the first press has
 * put something else under the pointer or given the focus to something else, the second one would hit that.
 *
 * @module
 */
import { isHeldEnter } from './held-key.ts'

/**
 * Time in milliseconds within which people make the second click of a double click.
 */
export const DOUBLE_CLICK_TIME = 500

/**
 * Keeps an event from everything on the page.
 *
 * @param event - Click or key.
 */
export function hold(event: Event): void {
  event.preventDefault()
  event.stopPropagation()
}

/**
 * Tells whether people have clicked with the pointer. A click with a key has no count, or no pointer where
 * Firefox counts it: when it opens a link.
 *
 * @param click - Click, or the press with which it begins.
 * @returns Whether it comes from a mouse, a finger or a pen.
 */
export function isByPointer(click: MouseEvent): boolean {
  const { detail, pointerType } = click as Partial<PointerEvent> & MouseEvent
  return detail > 0 && pointerType !== ''
}

/**
 * Lets clicks trigger nothing for a while. Clicks with a key always do.
 *
 * @param time - Time in milliseconds.
 * @returns A function that lets them count again before that time is over.
 */
export function ignoreClicks(time: number): () => void {
  const end = new AbortController()
  const options = { capture: true, signal: end.signal }

  /**
   * Holds a click with the pointer.
   *
   * @param click - Click, or the press with which it begins.
   */
  function holdClick(click: MouseEvent): void {
    if (isByPointer(click)) hold(click)
  }

  document.addEventListener('mousedown', holdClick, options)
  document.addEventListener('click', holdClick, options)
  setTimeout(() => end.abort(), time)
  return () => end.abort()
}

/**
 * Lets an Enter key trigger nothing for as long as people still hold it.
 */
export function ignoreHeldKey(): void {
  const end = new AbortController()
  const options = { capture: true, signal: end.signal }

  /**
   * Holds the repeated key, until people press one anew.
   *
   * @param press - Key that people press or hold.
   */
  function holdKey(press: KeyboardEvent): void {
    if (!press.repeat) end.abort()
    else if (isHeldEnter(press)) hold(press)
  }

  document.addEventListener('keydown', holdKey, options)
  document.addEventListener('keyup', ({ key }) => key === 'Enter' && end.abort(), options)
}

/**
 * Lets a second press trigger nothing. Call it as soon as something else lies under the pointer or has the focus.
 *
 * @param time - Time in milliseconds for which clicks trigger nothing.
 * @returns A function that lets clicks count again before that time is over, because something else has happened.
 */
export function ignoreSecondPress(time: number = DOUBLE_CLICK_TIME): () => void {
  ignoreHeldKey()
  return ignoreClicks(time)
}

/**
 * Creates a check for the presses on a button, or on several that belong together. Unlike `ignoreSecondPress()`, it lets
 * every other button answer at once, and a second press with the space bar counts as little as one with the pointer.
 *
 * @returns Tells whether a press counts, and is not the second one of a double click.
 */
export function createPressCheck(): (press: Event) => boolean {
  /**
   * Time of the last press that has counted.
   */
  let countedAt = -Infinity

  return ({ timeStamp }) => {
    if (timeStamp - countedAt < DOUBLE_CLICK_TIME) return false
    countedAt = timeStamp
    return true
  }
}
