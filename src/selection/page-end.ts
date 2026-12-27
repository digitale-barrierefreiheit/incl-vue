/**
 * End of a page on which a selection list stands. When people take back what they have chosen, its name below
 * the list goes away and the page gets shorter. If they see its end, everything in the window would move
 * down then, so the room of the name stays free.
 *
 * @module
 */
import { nextTick, watch } from 'vue'
import { listSurroundings } from '../shared/surroundings.ts'

/**
 * Custom property from which the CSS takes the free room below the list.
 */
const ROOM = '--dbf-selection-list-room'

/**
 * Measures how much further the page goes on below the window. In some apps, only a part of the page scrolls.
 * At its end, that is nothing, also where the browser rounds the height of the page but not the scrolled distance.
 *
 * @param list - Frame of the list.
 * @returns The distance in pixels, without end if nothing is scrolled: then nothing can move down either.
 */
function measurePageBelow(list: Element): number {
  const scrolled = listSurroundings(list).find(({ scrollTop }) => scrollTop > 0)
  if (!scrolled) return Infinity
  const isPage = scrolled === document.documentElement
  const height = isPage ? window.innerHeight : scrolled.clientHeight
  return Math.max(0, scrolled.scrollHeight - scrolled.scrollTop - height)
}

/**
 * Holds the end of the page while the list that is being set up changes with a choice.
 *
 * @param getList - Returns the frame of the list.
 * @param getChoice - Returns what people have chosen.
 */
export function useHeldPageEnd(getList: () => HTMLElement, getChoice: () => unknown): void {
  /**
   * Leaves more room than necessary during the change, so that the page never gets shorter, and then as much
   * as it needs.
   */
  async function holdPageEnd(): Promise<void> {
    const list = getList()
    const below = measurePageBelow(list)
    const freeRoom = parseFloat(list.style.getPropertyValue(ROOM)) || 0
    const wholeHeight = list.getBoundingClientRect().height + freeRoom
    list.style.setProperty(ROOM, `${wholeHeight}px`)
    await nextTick()
    const neededRoom = wholeHeight - list.getBoundingClientRect().height - below
    list.style.setProperty(ROOM, `${Math.max(0, neededRoom)}px`)
  }

  watch(getChoice, holdPageEnd)
}
