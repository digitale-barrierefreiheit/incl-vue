/**
 * List of a carousel as a browser draws and scrolls it. jsdom does neither.
 *
 * @module
 */
import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, vi } from 'vitest'

/**
 * Distance between two items in pixels.
 */
const GAP = 10

/**
 * Distance in pixels between the first item and the edge from which a browser measures.
 */
const MARGIN = 8

/**
 * Room that the list has.
 */
interface Room {
  /** Width of the list in pixels, or 0 while nobody sees it. */
  width: number
  /** How many items have room beside each other. */
  items: number
}

/**
 * Room that the list has when a test begins.
 */
const USUAL_ROOM: Room = { width: 400, items: 1 }

/**
 * Room that the list has now.
 */
const room = { ...USUAL_ROOM }

/**
 * Functions that wait for another width of the list.
 */
const watchers = new Set<() => void>()

/**
 * Tells of another width, as a browser does when it has drawn the page.
 */
class SizeObserver {
  /**
   * What the browser calls with every new width.
   */
  private readonly callback: () => void

  /**
   * Notes whom to tell.
   *
   * @param callback - Called with every new width.
   */
  constructor(callback: () => void) {
    this.callback = callback
  }

  /**
   * Begins to watch the list.
   */
  observe(): void {
    watchers.add(this.callback)
  }

  /**
   * Ends the watch.
   */
  disconnect(): void {
    watchers.delete(this.callback)
  }
}

/**
 * Tells how wide an item is.
 *
 * @returns The width in pixels.
 */
function measureItem(): number {
  return room.width === 0 ? 0 : (room.width - (room.items - 1) * GAP) / room.items
}

/**
 * Tells on which side of the first item all others stand.
 *
 * @returns 1 for the right side, and -1 for the left one in a text from right to left.
 */
function findSide(): 1 | -1 {
  return document.documentElement.dir === 'rtl' ? -1 : 1
}

/**
 * Tells how far an item stands from the first one. In a text from right to left the way leads to the left.
 *
 * @param position - Position of the item, from 0 on. A finger also stops between two items.
 * @returns The distance in pixels.
 */
function measureWay(position: number): number {
  return room.width === 0 ? 0 : findSide() * position * (measureItem() + GAP)
}

/**
 * Finds the list of the carousel.
 *
 * @returns The element that scrolls.
 */
export function findList(): HTMLElement {
  return document.querySelector<HTMLElement>('.carousel-list')!
}

/**
 * Tells which item stands at the start of the list.
 *
 * @returns Position of the item, from 0 on.
 */
export function readFront(): number {
  return Math.round(Math.abs(findList().scrollLeft / measureWay(1)))
}

/**
 * Counts who still watches the width of the list.
 *
 * @returns The number of observers.
 */
export function countWatchers(): number {
  return watchers.size
}

/**
 * Moves the list as a finger does, or as the browser while the list glides.
 *
 * @param position - Which item stands at the start then, from 0 on, also a place between two.
 */
export async function swipeTo(position: number): Promise<void> {
  findList().scrollLeft = measureWay(position)
  findList().dispatchEvent(new Event('scroll'))
  await flushPromises()
}

/**
 * Gives the list another width.
 *
 * @param width - Width in pixels, or 0 to hide the list.
 * @param items - How many items have room beside each other then.
 * @param draw - What the browser itself does before any script hears of it.
 */
export async function changeRoom(width: number, items = 1, draw?: () => void): Promise<void> {
  Object.assign(room, { width, items })
  draw?.()
  watchers.forEach((tell) => tell())
  await flushPromises()
}

/**
 * Lets time pass.
 *
 * @param time - Time in milliseconds.
 */
export async function letPass(time: number): Promise<void> {
  vi.advanceTimersByTime(time)
  await flushPromises()
}

/**
 * Lets the browser tell whether people have asked their device for less motion.
 *
 * @param isReduced - Whether they have.
 */
export function reduceMotion(isReduced: boolean): void {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: isReduced && query === '(prefers-reduced-motion: reduce)',
  }))
}

/**
 * Draws the list of every test of a file, and lets time pass only when a test says so.
 *
 * @param usualRoom - Room that the list has when a test begins.
 */
export function useDrawnList(usualRoom: Room = USUAL_ROOM): void {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.stubGlobal('ResizeObserver', SizeObserver)
    reduceMotion(false)
    Object.assign(room, usualRoom)
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockImplementation(() => room.width)
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(measureItem)
    vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function measure(
      this: HTMLElement,
    ) {
      return MARGIN + measureWay([...this.parentElement!.children].indexOf(this))
    })
    vi.spyOn(Element.prototype, 'scrollTo').mockImplementation(function scroll(
      this: Element,
      options?: ScrollToOptions | number,
    ) {
      const { left } = options as ScrollToOptions
      const isBeforeFirst = left! * findSide() < 0
      const place = isBeforeFirst ? 0 : left!
      if (this.scrollLeft === place) return
      this.scrollLeft = place
      this.dispatchEvent(new Event('scroll'))
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    document.documentElement.removeAttribute('dir')
  })
}
