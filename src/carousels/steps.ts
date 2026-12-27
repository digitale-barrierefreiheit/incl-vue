/**
 * Steps from one item of a carousel to another one, with its buttons or with keys, and what screen readers say about
 * them.
 *
 * @module
 */
import { computed, type ComputedRef, type Ref } from 'vue'
import { useSpokenLine } from '../shared/spoken-line.ts'
import { findItemByKey } from './item-keys.ts'
import { numberItems } from './item-numbers.ts'
import { readItemWords } from './item-words.ts'
import type { ItemsInView } from './items-in-view.ts'

/**
 * Steps through a carousel.
 */
export interface Steps {
  /** Number of the items in view, such as „Bild 2 von 5“. */
  number: ComputedRef<string>
  /** What only screen readers say about the last step. */
  words: Readonly<Ref<string>>
  /** Leads to the next item or to the previous one. */
  goBy: (distance: 1 | -1) => void
  /** Leads to the item that a key on the list means. */
  goByKey: (press: KeyboardEvent) => void
}

/**
 * Tells whether people have asked their device for less motion.
 *
 * @returns Whether they want to see the next item without any movement.
 */
function wantsLessMotion(): boolean {
  return matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Lets people step through the carousel that is being set up.
 *
 * @param view - What people see of its items.
 * @param getItemLabel - Returns the word for one item, such as „Bild“.
 * @returns The steps and what they say.
 */
export function useSteps(view: ItemsInView, getItemLabel: () => string): Steps {
  const { items, total, front, inView, last, bringToFront } = view
  const { words, say } = useSpokenLine()
  const number = computed(() => numberItems(getItemLabel(), front.value, inView.value, total.value))

  /**
   * Finds the item that comes into view. Of several cards it is the last one, on the way back the first one, and at the
   * end of the list always the last one.
   *
   * @param position - Position of the item that comes to the front.
   * @returns Position of the item.
   */
  function findNew(position: number): number {
    const isOnwards = position > front.value || position === last.value
    return isOnwards ? position + inView.value - 1 : position
  }

  /**
   * Names an item for screen readers.
   *
   * @param position - Position of the item.
   * @returns Its number, followed by its words.
   */
  function nameItem(position: number): string {
    const itemNumber = numberItems(getItemLabel(), position, 1, total.value)
    return [itemNumber, readItemWords(items.value![position]!)].filter(Boolean).join(': ')
  }

  /**
   * Leads to an item. Where there is none, screen readers say once more where people are. The list glides only to the
   * next item, because light and dark pictures could flash by on a longer way.
   *
   * @param position - Position of the item.
   */
  function goTo(position: number): void {
    if (!items.value![position] || position > last.value) {
      say(number.value)
      return
    }
    const name = nameItem(findNew(position))
    const isNear = Math.abs(position - front.value) < 2
    bringToFront(position, isNear && !wantsLessMotion() ? 'smooth' : 'instant')
    say(name)
  }

  /**
   * Leads to the next item or to the previous one.
   *
   * @param distance - 1 for the next item, -1 for the previous one.
   */
  function goBy(distance: 1 | -1): void {
    goTo(front.value + distance)
  }

  /**
   * Leads to the item that a key means. While people hold it, the key counts once, because light and dark pictures
   * could flash by.
   *
   * @param press - Key on the list.
   */
  function goByKey(press: KeyboardEvent): void {
    const position = findItemByKey(press, front.value, last.value)
    if (position === undefined || press.defaultPrevented) return
    press.preventDefault()
    if (!press.repeat) goTo(position)
  }

  return { number, words, goBy, goByKey }
}
