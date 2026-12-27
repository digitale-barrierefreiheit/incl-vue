/**
 * Titles that stay in their place in the window while people open and close a menu or a group with them.
 * Otherwise a second click at the same place would hit something else, such as a link.
 *
 * @module
 */
import { onBeforeUnmount, onMounted, type ShallowRef } from 'vue'
import { useClicksWithin } from '../shared/clicks-within.ts'
import { measureTop, SMALLEST_MOVE } from '../shared/held-place.ts'
import { fillHeight, limitHeight, measureOuterHeight, releaseHeight } from './column-height.ts'
import { bringIntoColumn, isBesideText, makeRoom } from './column.ts'
import { holdPage } from './page-end.ts'

/**
 * Titles that open and close something in a navigation.
 */
const TITLES = '.navigation-menu-title, .navigation-group-title'

/**
 * Where a navigation stands when people click on a title, in pixels.
 */
interface Place {
  /** How far the page is scrolled. */
  scrollY: number
  /** Distance of the navigation to the top of the window. */
  top: number
  /** Height that the navigation takes on the page. */
  outerHeight: number
  /** How far the navigation is scrolled if it scrolls by itself. */
  scrollTop: number
}

/**
 * Notes where a navigation stands.
 *
 * @param navigation - Navigation of the page.
 * @returns Its place.
 */
function notePlace(navigation: HTMLElement): Place {
  return {
    scrollY: window.scrollY,
    top: measureTop(navigation),
    outerHeight: measureOuterHeight(navigation),
    scrollTop: navigation.scrollTop,
  }
}

/**
 * Brings a column to its place again, although it has got higher or lower.
 *
 * @param column - Column beside the text.
 * @param place - Where the column stood before.
 */
function holdColumn(column: HTMLElement, place: Place): void {
  releaseHeight(column)
  makeRoom(column, place.scrollTop)
  fillHeight(column, place.outerHeight)
  holdPage(place.scrollY)
  limitHeight(column, place.top)
}

/**
 * Brings a title to its place again after people have opened or closed something with it. In a column a title
 * that an edge has cut is in view as a whole then.
 *
 * @param navigation - Navigation of the title.
 * @param title - Title of a menu or a group.
 * @param place - Where the navigation stood before.
 */
function holdTitle(navigation: HTMLElement, title: Element, place: Place): void {
  if (isBesideText(navigation)) {
    holdColumn(navigation, place)
    bringIntoColumn(navigation, title)
  } else {
    holdPage(place.scrollY)
  }
}

/**
 * Keeps the titles of the navigation that is being set up in their place while people click on them. What
 * holds a column is taken back as soon as they scroll the page or change the size of the window.
 *
 * @param navigation - The navigation.
 */
export function useHeldTitles(navigation: Readonly<ShallowRef<HTMLElement | null>>): void {
  let isWaiting = false
  let heldScrollY = NaN

  /**
   * Gives a column its own height again.
   */
  function release(): void {
    if (navigation.value) releaseHeight(navigation.value)
  }

  /**
   * Gives a column its own height again if people have scrolled the page, and not the script. That happens
   * right before the browser draws the page: Firefox warns developers of whatever moves something at once.
   */
  function releaseAfterScrolling(): void {
    requestAnimationFrame(() => {
      const isHeld = Math.abs(window.scrollY - heldScrollY) < SMALLEST_MOVE
      if (!isHeld) release()
    })
  }

  onMounted(() => {
    window.addEventListener('scroll', releaseAfterScrolling, { passive: true })
    window.addEventListener('resize', release)
  })
  onBeforeUnmount(() => {
    window.removeEventListener('scroll', releaseAfterScrolling)
    window.removeEventListener('resize', release)
  })
  useClicksWithin(
    () => navigation.value!,
    ({ target }) => {
      const title = target instanceof Element ? target.closest(TITLES) : null
      if (!title || !navigation.value || isWaiting) return
      const place = notePlace(navigation.value)
      isWaiting = true
      requestAnimationFrame(() => {
        isWaiting = false
        heldScrollY = place.scrollY
        if (navigation.value) holdTitle(navigation.value, title, place)
      })
    },
  )
}
