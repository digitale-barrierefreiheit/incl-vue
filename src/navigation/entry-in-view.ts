/**
 * Keeps entries in view in a column that sticks to the window beside the text, and that scrolls by itself
 * because it is higher than the window: the marked entry and the one with the focus.
 *
 * @module
 */
import { nextTick, onMounted, watch, type Ref, type ShallowRef } from 'vue'
import { isShown } from './visibility.ts'

/**
 * Property by which the CSS of the design system knows how much room a column has below its last entry.
 */
const ROOM_PROPERTY = '--dbf-list-room'

/**
 * Tells whether a navigation has more entries than it can show at once.
 *
 * @param navigation - Navigation, which may be a column with a largest height.
 * @returns Whether it scrolls by itself.
 */
function scrollsByItself(navigation: HTMLElement): boolean {
  return navigation.scrollHeight > navigation.clientHeight
}

/**
 * Measures where a column stands at the start of the page, below the header. Further down it sticks to
 * the window.
 *
 * @param column - Navigation that sticks to the window.
 * @returns The distance to the top of the page in pixels.
 */
function measureStart(column: HTMLElement): number {
  const { position } = column.style
  column.style.position = 'static'
  const start = column.getBoundingClientRect().top + window.scrollY
  column.style.position = position
  return start
}

/**
 * Makes room below the last entry of a column that does not fit into the window at the start of the page.
 * It stands lower there than later, so that its end lies below the window, and its last entries could not
 * get into view. The entries that people see stay in their place.
 *
 * @param column - Navigation that sticks to the window.
 * @param start - Where it stands at the start of the page.
 */
function makeRoom(column: HTMLElement, start: number): void {
  const roomSoFar = parseFloat(column.style.getPropertyValue(ROOM_PROPERTY)) || 0
  const endOfEntries = start + column.scrollHeight - roomSoFar
  const wayToTheTop = Math.max(start - parseFloat(getComputedStyle(column).top), 0)
  const room = endOfEntries > window.innerHeight ? wayToTheTop : 0
  column.style.setProperty(ROOM_PROPERTY, `${room}px`)
}

/**
 * Scrolls a column to its marked entry if that is out of sight at the start of the page. Neither the page
 * nor the focus moves.
 *
 * @param column - Navigation that sticks to the window.
 * @param start - Where it stands at the start of the page.
 */
function showMarkedEntry(column: HTMLElement, start: number): void {
  const entry = [...column.querySelectorAll('[aria-current]')].filter(isShown).at(-1)
  if (!entry) return
  const { top, height } = entry.getBoundingClientRect()
  const place = top - column.getBoundingClientRect().top
  const shownHeight = Math.min(column.clientHeight, Math.max(window.innerHeight - start, 0))
  const lowestPlace = shownHeight - height
  if (place < 0 || place > lowestPlace) column.scrollTop += place - lowestPlace / 2
}

/**
 * Shows the marked entry of the navigation that is being set up when the page opens, and whenever another
 * entry is marked, if the navigation is a column that sticks to the window.
 *
 * @param navigation - The navigation.
 * @param current - What changes as soon as another entry is marked.
 */
export function useEntryInView(
  navigation: Readonly<ShallowRef<HTMLElement | null>>,
  current: Ref<unknown>,
): void {
  /**
   * Makes room for the entries and shows the marked one.
   */
  function arrangeEntries(): void {
    const column = navigation.value
    if (!column || getComputedStyle(column).position !== 'sticky') return
    const start = measureStart(column)
    makeRoom(column, start)
    if (scrollsByItself(column)) showMarkedEntry(column, start)
  }

  onMounted(() => {
    watch(current, arrangeEntries, { flush: 'post' })
    void nextTick(arrangeEntries)
  })
}

/**
 * Shows the whole entry that people reach with the keyboard, of which Firefox leaves a part out of sight at
 * the edge of a column. An entry that people click stays where it is, or else they would miss it.
 *
 * @param event - The focus has come to an entry of a navigation.
 */
export function showFocusedEntry({ target, currentTarget }: FocusEvent): void {
  const entry = target as HTMLElement
  if (!scrollsByItself(currentTarget as HTMLElement) || !entry.matches(':focus-visible')) return
  entry.scrollIntoView({ block: 'nearest' })
}
