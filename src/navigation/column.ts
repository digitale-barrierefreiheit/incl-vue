/**
 * Column beside the text that sticks to the window while the page scrolls. It is never higher than the window
 * and scrolls by itself if it has more entries.
 *
 * @module
 */
import { onBeforeUnmount, onMounted, shallowRef, type Ref, type ShallowRef } from 'vue'

/**
 * Property by which the CSS of the design system knows how much room a column has below its last entry.
 */
const ROOM_PROPERTY = '--dbf-list-room'

/**
 * Finds the element that sticks to the window with a navigation and scrolls by itself.
 *
 * @param navigation - Navigation of the page.
 * @returns The navigation itself, or the whole header of an app that has everything in one column.
 */
export function findColumn(navigation: HTMLElement): HTMLElement {
  return navigation.closest<HTMLElement>('.app-frame-in-one-column > .app-header') ?? navigation
}

/**
 * Tells whether a column stands beside the text and sticks to the window. In a low window the column of an app scrolls
 * away with the page: its CSS lets it stick far above the window.
 *
 * @param column - Element that the CSS of an app may make a column.
 * @returns Whether it is one now.
 */
export function isBesideText(column: HTMLElement): boolean {
  const { position, top } = getComputedStyle(column)
  return position === 'sticky' && !(parseFloat(top) < 0)
}

/**
 * Measures where a column stands at the start of the page, below the header. Further down it sticks to
 * the window.
 *
 * @param column - Column beside the text.
 * @returns The distance to the top of the page in pixels.
 */
export function measureStart(column: HTMLElement): number {
  const { position } = column.style
  column.style.position = 'static'
  const start = column.getBoundingClientRect().top + window.scrollY
  column.style.position = position
  return start
}

/**
 * Makes room below the last entry of a column that does not fit into the window at the start of the page.
 * It stands lower there than later, so that its end lies below the window, and its last entries could not
 * get into view. It gets more room if it could not be scrolled to its place without that.
 *
 * @param column - Column beside the text.
 * @param place - How far the column shall be scrolled in pixels, as before if nobody says it.
 */
export function makeRoom(column: HTMLElement, place = column.scrollTop): void {
  column.style.removeProperty(ROOM_PROPERTY)
  const start = measureStart(column)
  const { top, maxHeight } = getComputedStyle(column)
  const { scrollHeight } = column
  const isTooHigh = start + scrollHeight > window.innerHeight
  const wayToTheTop = isTooHigh ? Math.max(start - parseFloat(top), 0) : 0
  const wayToItsPlace = place > 0 ? place + parseFloat(maxHeight) - scrollHeight : 0
  const room = wayToItsPlace > wayToTheTop ? wayToItsPlace : wayToTheTop
  column.style.setProperty(ROOM_PROPERTY, `${room}px`)
  column.scrollTop = place
}

/**
 * Scrolls a column as little as possible until people see the whole of something in it. Neither the page nor
 * the focus moves.
 *
 * @param column - Column beside the text.
 * @param element - Entry or title in the column.
 * @param rest - How much more of the column people shall see there, in pixels.
 */
export function bringIntoColumn(column: HTMLElement, element: Element, rest = 0): void {
  const edges = column.getBoundingClientRect()
  const { top, bottom } = element.getBoundingClientRect()
  const above = Math.max(edges.top, 0) - top
  const below = bottom - Math.min(edges.bottom, window.innerHeight)
  if (above > 0) column.scrollTop -= above + rest
  else if (below > 0) column.scrollTop += below + rest
}

/**
 * Lets the Tab key pass a column, at which Firefox would stop because it scrolls.
 *
 * @param element - Element that may be a column.
 * @param isColumn - Whether it is one now.
 */
function letTabKeyPass(element: HTMLElement, isColumn: boolean): void {
  if (isColumn) element.tabIndex = -1
  else element.removeAttribute('tabindex')
}

/**
 * Follows whether the navigation that is being set up stands beside the text, and makes room below its last
 * entry there, also after the window has got another size or a group has opened or closed.
 *
 * @param column - Element that is a column as soon as the navigation stands beside the text.
 * @returns Whether it is one now; not before it stands on the page.
 */
export function useColumn(
  column: Readonly<Ref<HTMLElement | null>>,
): Readonly<ShallowRef<boolean>> {
  const isColumn = shallowRef(false)

  /**
   * Looks where the navigation stands now. A group may tell that it has opened after the navigation has gone.
   */
  function look(): void {
    if (!column.value) return
    isColumn.value = isBesideText(column.value)
    letTabKeyPass(column.value, isColumn.value)
    if (isColumn.value) makeRoom(column.value)
  }

  onMounted(() => {
    look()
    column.value!.addEventListener('toggle', look, { capture: true })
    window.addEventListener('resize', look)
  })
  onBeforeUnmount(() => window.removeEventListener('resize', look))
  return isColumn
}
