/**
 * Place to which a selection list has scrolled its box itself, so that people see the row that they need. The
 * box stays there while the window or its rows change, until people scroll, search or click.
 *
 * @module
 */
import { useClicksWithin } from '../shared/clicks-within.ts'
import { showNeededRow } from './needed-row.ts'

/**
 * What the box of a list does with its place.
 */
interface BoxPlace {
  /** Shows the row that people need, and keeps it in view from now on. */
  hold: () => void
  /** Shows that row again after a change around it, unless people have left it. */
  restore: () => void
  /** Leaves the box to people. */
  release: () => void
  /** Listeners for the box, by the names of the events. */
  listeners: Record<string, (event: Event) => void>
}

/**
 * Notes the place of the box that is being set up.
 *
 * @param getBox - Returns the box.
 * @returns What the box does with its place.
 */
export function useBoxPlace(getBox: () => HTMLElement): BoxPlace {
  let place: Pick<HTMLElement, 'scrollTop' | 'scrollHeight'> | undefined
  let usesKeys = false
  let keptFocus: EventTarget | null = null

  /**
   * Shows the row that people need, and keeps it in view from now on.
   */
  function hold(): void {
    const box = getBox()
    showNeededRow(box)
    place = { scrollTop: box.scrollTop, scrollHeight: box.scrollHeight }
  }

  /**
   * Leaves the box to people.
   */
  function release(): void {
    place = undefined
  }

  /**
   * Notes that people have scrolled the box. The browser does so as well when rows get another size, but then
   * the content is not as high as before.
   */
  function noteScrolling(): void {
    const { scrollTop, scrollHeight } = getBox()
    if (scrollTop !== place?.scrollTop && scrollHeight === place?.scrollHeight) release()
  }

  /**
   * Notes whether the focus only goes to another window, from which people come back.
   *
   * @param event - The focus leaves a row.
   */
  function noteFocus({ target }: Event): void {
    keptFocus = target === document.activeElement ? target : null
  }

  /**
   * Shows the row to which the keyboard has moved the focus. In Safari, only the last key tells that of a radio
   * button.
   *
   * @param event - The focus comes to a row.
   */
  function showFocusedRow({ target }: Event): void {
    const isNew = target !== keptFocus
    if (isNew && (usesKeys || (target as Element).matches(':focus-visible'))) hold()
  }

  useClicksWithin(getBox, () => usesKeys || release())

  return {
    hold,
    restore: () => place && hold(),
    release,
    listeners: {
      scroll: noteScrolling,
      focusout: noteFocus,
      focusin: showFocusedRow,
      keydown: () => (usesKeys = true),
      pointerdown: () => (usesKeys = false),
    },
  }
}
