/**
 * Message about an action that needs a choice. It comes and goes without moving the rows of the table: a second click on
 * the same place would hit another row otherwise.
 *
 * @module
 */
import { nextTick, onBeforeUnmount, shallowRef, watch, type Ref } from 'vue'
import { showActionPart } from './action-view.ts'
import type { DbfDataTableRecord } from './contents.ts'

/**
 * State of the message: not there, to be read, or without words any more, in its old place.
 */
type MessageState = 'absent' | 'shown' | 'hidden'

/**
 * Message of the actions of a table.
 */
export interface ChoiceError {
  /** State of the message. */
  state: Readonly<Ref<MessageState>>
  /** How often people have missed it. With every time, screen readers have to read the message anew. */
  occasion: Readonly<Ref<number>>
  /** Shows the message, together with the button that people have pressed. */
  show: (button: HTMLElement) => Promise<void>
}

/**
 * Lets the page scroll to a place at once, also if it scrolls smoothly.
 *
 * @param top - Distance in pixels from the beginning of the page.
 */
function jumpTo(top: number): void {
  window.scrollTo({ top, behavior: 'instant' })
}

/**
 * Changes something above the rows while the browser does not scroll to make up for it. Safari would do so only with
 * the next click, and the rows would move under the finger then. It respects the wish only if something has scrolled
 * right before: a pixel there and back is enough, and nobody sees it.
 *
 * @param change - Changes the page.
 */
async function changeWithoutScrolling(change: () => void): Promise<void> {
  const { scrollY } = window
  const root = document.documentElement
  jumpTo(scrollY - 1)
  jumpTo(scrollY)
  root.style.overflowAnchor = 'none'
  change()
  await nextTick()
  root.getBoundingClientRect()
  root.style.overflowAnchor = ''
}

/**
 * Manages the message for the actions that are being set up.
 *
 * @param getActions - Returns the element around the actions.
 * @param hasChoice - Tells whether something is chosen.
 * @param getRecords - Returns the records from which people choose. With others, the message is out of date.
 * @returns The message.
 */
export function useChoiceError(
  getActions: () => HTMLElement,
  hasChoice: () => boolean,
  getRecords: () => DbfDataTableRecord[],
): ChoiceError {
  const state = shallowRef<MessageState>('absent')
  const occasion = shallowRef(0)

  /**
   * Finds the rows, whose place must not change.
   *
   * @returns The table.
   */
  function findTable(): Element {
    return getActions().parentElement!.querySelector('table')!
  }

  /**
   * Tells whether the actions stand over the rows, at the edge of the window. Only there, the room of a message without
   * words covers something.
   *
   * @returns Whether they do.
   */
  function areOverRows(): boolean {
    const actions = getActions().getBoundingClientRect()
    const table = findTable().getBoundingClientRect()
    return table.top <= actions.top && actions.bottom <= table.bottom
  }

  /**
   * Takes the room of the message away as soon as people have scrolled, and scrolls back as far as the rows move up with
   * that.
   */
  async function giveRoomBack(): Promise<void> {
    if (!areOverRows()) return
    window.removeEventListener('scrollend', giveRoomBack)
    const { top } = findTable().getBoundingClientRect()
    await changeWithoutScrolling(() => {
      state.value = 'absent'
    })
    const moved = findTable().getBoundingClientRect().top - top
    window.scrollBy({ top: moved, behavior: 'instant' })
  }

  /**
   * Shows the message. Both it and the pressed button shall be in view, at last the message.
   *
   * @param button - Button that people have pressed.
   */
  async function show(button: HTMLElement): Promise<void> {
    window.removeEventListener('scrollend', giveRoomBack)
    await changeWithoutScrolling(() => {
      state.value = 'shown'
      occasion.value += 1
    })
    showActionPart(button)
    showActionPart(getActions().querySelector<HTMLElement>('.field-error')!)
  }

  watch(hasChoice, () => {
    if (state.value !== 'shown') return
    state.value = 'hidden'
    window.addEventListener('scrollend', giveRoomBack)
  })
  watch(getRecords, () => {
    state.value = 'absent'
  })
  onBeforeUnmount(() => window.removeEventListener('scrollend', giveRoomBack))

  return { state, occasion, show }
}
