/**
 * Keeps the marked entry of a column in view that scrolls by itself, because it is higher than the window.
 *
 * @module
 */
import { onMounted, watch, type Ref, type ShallowRef } from 'vue'
import { isShown } from './visibility.ts'

/**
 * Measures how much of a column the window shows at the start of the page, where the column begins below
 * the header. Further down it sticks to the window and shows more.
 *
 * @param column - Navigation that scrolls by itself.
 * @returns The height in pixels.
 */
function measureShownHeight(column: HTMLElement): number {
  const { position } = column.style
  column.style.position = 'static'
  const start = column.getBoundingClientRect().top + window.scrollY
  column.style.position = position
  return Math.min(column.clientHeight, Math.max(window.innerHeight - start, 0))
}

/**
 * Scrolls a column to its marked entry if that is out of sight. Neither the page nor the focus moves.
 *
 * @param column - Navigation that may scroll by itself.
 */
function showMarkedEntry(column: HTMLElement): void {
  if (column.scrollHeight <= column.clientHeight) return
  const entry = [...column.querySelectorAll('[aria-current]')].filter(isShown).at(-1)
  if (!entry) return
  const { top, height } = entry.getBoundingClientRect()
  const place = top - column.getBoundingClientRect().top
  const room = measureShownHeight(column) - height
  if (place < 0 || place > room) column.scrollTop += place - room / 2
}

/**
 * Shows the marked entry of the navigation that is being set up when the page opens, and whenever another
 * entry is marked.
 *
 * @param navigation - The navigation.
 * @param current - What changes as soon as another entry is marked.
 */
export function useEntryInView(
  navigation: Readonly<ShallowRef<HTMLElement | null>>,
  current: Ref<unknown>,
): void {
  onMounted(() =>
    watch(current, () => showMarkedEntry(navigation.value!), { flush: 'post', immediate: true }),
  )
}
