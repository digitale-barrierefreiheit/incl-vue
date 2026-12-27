/**
 * Way of the focus when the button that people have pressed makes room for a bar, and when the bar disappears together
 * with its button „Abbrechen“.
 *
 * @module
 */
import { nextTick, watch, type Ref } from 'vue'
import { ignoreSecondPress } from '../shared/second-press.ts'
import { focusText } from '../shared/text-focus.ts'

/**
 * What can take the focus in the bar or in its place: a link, a button or the title of a notice.
 */
const TARGETS = 'a[href], button, .notice-title, [tabindex="-1"]'

/**
 * Lists the elements that stand between two others.
 *
 * @param start - Element before them, or `null` if they are the first ones.
 * @param end - Element behind them.
 * @returns The elements in the order of the page.
 */
function listBetween(start: Element | null, end: Element): Element[] {
  const siblings = [...end.parentElement!.children]
  return siblings.slice(start ? siblings.indexOf(start) + 1 : 0, siblings.indexOf(end))
}

/**
 * Finds what takes the focus first.
 *
 * @param elements - The bar, or the elements in its place.
 * @returns The first link, button or title, or `undefined` without one.
 */
function findTarget(elements: Element[]): HTMLElement | undefined {
  return elements
    .flatMap((element) => [element, ...element.querySelectorAll('*')])
    .find((element): element is HTMLElement => element.matches(TARGETS))
}

/**
 * Hands the focus on when a bar appears or disappears and what has had the focus goes with that.
 *
 * @param bar - Element of the bar, as long as something goes on.
 * @param status - Element right behind the bar, which always stays.
 * @param isRunning - Tells whether something goes on.
 */
export function useFocusHandover(
  bar: Readonly<Ref<HTMLElement | null>>,
  status: Readonly<Ref<HTMLElement | null>>,
  isRunning: () => boolean,
): void {
  watch(isRunning, async () => {
    const focused = document.activeElement!
    const before = bar.value?.previousElementSibling ?? null
    await nextTick()
    if (focused.isConnected) return
    ignoreSecondPress()
    const target = findTarget(bar.value ? [bar.value] : listBetween(before, status.value!))
    if (target) focusText(target)
  })
}
