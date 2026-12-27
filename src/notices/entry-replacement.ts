/**
 * Notice in the place of an entry that people have deleted. The button with the focus is gone with the entry, and
 * something else lies under the pointer.
 *
 * @module
 */
import { onBeforeUnmount, onMounted, watch, type Ref } from 'vue'
import { comesLater } from '../shared/appearance.ts'
import { useLastAction } from '../shared/last-action.ts'
import { ignoreSecondPress } from '../shared/second-press.ts'
import { useSpokenLine } from '../shared/spoken-line.ts'

/**
 * Lets the notice that is being set up take the place of an entry: with the focus on its title, or with a sentence
 * for screen readers if people have already moved the focus somewhere else. Neither then nor after people have
 * pressed a button in it does a second press trigger anything.
 *
 * @param notice - Element of the notice, as long as it is open.
 * @param takesFocus - Whether the notice takes the place of an entry.
 * @returns What only screen readers say about the notice.
 */
export function useEntryReplacement(
  notice: Readonly<Ref<HTMLElement | null>>,
  takesFocus: () => boolean,
): Readonly<Ref<string>> {
  const { words, say, clear } = useSpokenLine()
  const { lastUsed } = useLastAction()
  const isNew = comesLater()

  /**
   * Tells whether people have moved the focus somewhere else since they have deleted the entry. Otherwise it is lost with
   * the entry, or still on a button that has deleted several entries at once and stays on the page.
   *
   * @param element - Element of the notice.
   * @returns Whether the focus has to stay where it is.
   */
  function isFocusElsewhere(element: HTMLElement): boolean {
    const { activeElement: focused } = document
    const isLost = focused?.contains(element) ?? true
    const isOnPressedButton = focused === lastUsed.value && focused?.matches('button')
    return !isLost && !isOnPressedButton
  }

  /**
   * Takes the place of an entry.
   *
   * @param element - Element of the notice.
   */
  function takePlace(element: HTMLElement): void {
    ignoreSecondPress()
    const title = element.querySelector<HTMLElement>('.notice-title')
    if (!isFocusElsewhere(element)) title?.focus({ preventScroll: true })
    if (title && document.activeElement !== title) say(title.textContent)
  }

  /**
   * Leaves the place to the entry that people have taken back.
   *
   * @param element - Element of the notice, which may have left the page already.
   */
  function givePlaceBack(element: HTMLElement): void {
    clear()
    if (element.contains(lastUsed.value)) ignoreSecondPress()
  }

  /**
   * Follows the notice as it opens or closes.
   *
   * @param now - Element of the open notice.
   * @param before - Element of the notice that has been open until now.
   */
  function follow(now: HTMLElement | null, before: HTMLElement | null): void {
    if (!takesFocus()) return
    if (now) takePlace(now)
    else if (before) givePlaceBack(before)
  }

  onMounted(() => {
    if (isNew) follow(notice.value, null)
    watch(notice, follow, { flush: 'post' })
  })
  onBeforeUnmount(() => follow(null, notice.value))
  return words
}
