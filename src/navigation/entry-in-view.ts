/**
 * Keeps entries of a navigation in view: in a column beside the text, which scrolls by itself, the current
 * one with its whole group, and everywhere the one with the focus.
 *
 * @module
 */
import { onMounted, watch, type Ref, type WatchSource } from 'vue'
import { SMALLEST_MOVE } from '../shared/held-place.ts'
import { isShown } from '../shared/visibility.ts'
import { releaseHeight } from './column-height.ts'
import { bringIntoColumn, makeRoom, measureStart } from './column.ts'

/**
 * Part of a column in pixels from its beginning, however far it is scrolled.
 */
interface Part {
  /** Where the part begins. */
  start: number
  /** Where the part ends. */
  end: number
}

/**
 * Measures where something stands in a column.
 *
 * @param column - Column beside the text.
 * @param element - Entry, title, list or group in the column.
 * @returns Its part of the column, with the room that the ring around the focus needs.
 */
function measurePart(column: HTMLElement, element: Element): Part {
  const beginning = column.getBoundingClientRect().top - column.scrollTop
  const ring = parseFloat(getComputedStyle(column).paddingTop)
  const { top, bottom } = element.getBoundingClientRect()
  return { start: top - beginning - ring, end: bottom - beginning + ring }
}

/**
 * Measures how much of a column people see at the start of the page, where it reaches below the window.
 *
 * @param column - Column beside the text.
 * @returns The height in pixels.
 */
function measureSeen(column: HTMLElement): number {
  return Math.min(column.clientHeight, window.innerHeight - measureStart(column))
}

/**
 * Finds the marked entry of a navigation, or the title of a closed group with this entry.
 *
 * @param navigation - Navigation of the page.
 * @returns The entry or the title, or `undefined` without one.
 */
function findCurrentEntry(navigation: HTMLElement): Element | undefined {
  return [...navigation.querySelectorAll('[aria-current]')].filter(isShown).at(-1)
}

/**
 * Finds the whole list in which something stands. A list inside another one is only a part of that.
 *
 * @param column - Column beside the text.
 * @param element - Entry or group in the column.
 * @returns The list, or `undefined` for a group that stands beside the lists.
 */
function findList(column: HTMLElement, element: Element): Element | undefined {
  return [...column.querySelectorAll('.navigation-list')].find((list) => list.contains(element))
}

/**
 * Finds what stands above the entries of a list.
 *
 * @param list - List in a column.
 * @returns The title of the list, or the list itself without a title.
 */
function findTitle(list: Element): Element {
  const title = list.previousElementSibling
  return title?.matches('.navigation-title') ? title : list
}

/**
 * Finds the place at which a column shows the whole group of an entry, or the whole list of an entry in no
 * group. It is the first of three from which people see all of that: the beginning of the column, the title
 * of the list and the title of the group. If the group is too high, the column goes on until people see the
 * entry with one more below it.
 *
 * @param column - Column beside the text.
 * @param entry - Current entry of the column.
 * @returns How far to scroll the column, in pixels.
 */
function findPlace(column: HTMLElement, entry: Element): number {
  const seen = measureSeen(column)
  const group = entry.closest('.navigation-group')
  const list = findList(column, group ?? entry)
  const titles = [list && findTitle(list), group].filter((title) => !!title)
  const starts = [0, ...titles.map((title) => measurePart(column, title).start)]
  const { end } = measurePart(column, group ?? list ?? entry)
  const placeOfAll = starts.find((start) => end - start <= seen)
  if (placeOfAll !== undefined) return placeOfAll
  const current = measurePart(column, entry)
  const placeOfEntry = current.end + entry.getBoundingClientRect().height - seen
  return Math.min(Math.max(starts.at(-1)!, placeOfEntry), current.start)
}

/**
 * Tells whether people have a column under their pointer and see its current entry. It must not move then,
 * or the entry would slip away that they have just clicked.
 *
 * @param column - Column beside the text.
 * @param entry - Current entry of the column.
 * @returns Whether the column has to stay where it is.
 */
function isInUse(column: HTMLElement, entry: Element): boolean {
  const { start, end } = measurePart(column, entry)
  const isAbove = start <= column.scrollTop - SMALLEST_MOVE
  const isBelow = end >= column.scrollTop + measureSeen(column) + SMALLEST_MOVE
  return column.matches(':hover') && !isAbove && !isBelow
}

/**
 * Shows the current entry of a column. A page is marked when it opens, a section while people read; so the
 * column moves for a section only if it has to.
 *
 * @param column - Column beside the text.
 */
function showCurrentEntry(column: HTMLElement): void {
  const entry = findCurrentEntry(column)
  if (!entry) return
  if (entry.getAttribute('aria-current') === 'location') {
    bringIntoColumn(column, entry, entry.getBoundingClientRect().height)
  } else if (!isInUse(column, entry)) {
    column.scrollTop = findPlace(column, entry)
  }
}

/**
 * Shows the whole entry that people reach with the keyboard, of which Firefox leaves a part out of sight at
 * the edge of a column. An entry that people click stays where it is, or else they would miss it.
 *
 * @param event - The focus has come to an entry of a navigation.
 */
function showFocusedEntry({ target, currentTarget }: FocusEvent): void {
  const entry = target as HTMLElement
  const { scrollHeight, clientHeight } = currentTarget as HTMLElement
  const scrollsByItself = scrollHeight > clientHeight
  if (scrollsByItself && entry.matches(':focus-visible')) entry.scrollIntoView({ block: 'nearest' })
}

/**
 * Keeps the current entry of the navigation that is being set up in view, and the one with the focus. The
 * current one comes into view as soon as the navigation stands beside the text, and whenever another page opens
 * or another entry is marked. When the fonts of the page arrive after that, entries may get lower. So the column
 * then starts anew, unless people already use it.
 *
 * @param navigation - Element that is a column as soon as the navigation stands beside the text.
 * @param isBesideText - Whether it is one now.
 * @param changes - What changes with another page or another entry.
 */
export function useEntryInView(
  navigation: Readonly<Ref<HTMLElement | null>>,
  isBesideText: Readonly<Ref<boolean>>,
  changes: WatchSource[],
): void {
  let place = 0

  /**
   * Shows the current entry, if the navigation stands beside the text.
   */
  function start(): void {
    const column = navigation.value
    if (!column || !isBesideText.value) return
    releaseHeight(column)
    makeRoom(column)
    showCurrentEntry(column)
    place = column.scrollTop
  }

  /**
   * Shows the current entry once more, unless people have scrolled the column or have the pointer or the
   * focus in it.
   */
  function startAnew(): void {
    const column = navigation.value
    const isUsed =
      column?.scrollTop !== place ||
      column.matches(':hover') ||
      column.contains(document.activeElement)
    if (!isUsed) start()
  }

  watch(changes, start, { flush: 'post' })
  watch(
    isBesideText,
    () => {
      start()
      const focused = document.activeElement
      if (navigation.value?.contains(focused)) focused!.scrollIntoView({ block: 'nearest' })
    },
    { flush: 'post' },
  )
  onMounted(() => {
    navigation.value!.addEventListener('focusin', showFocusedEntry)
    void document.fonts?.ready.then(startAnew)
  })
}
