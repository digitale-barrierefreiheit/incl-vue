/**
 * Box of a selection list as a browser draws it with the CSS of the design system. jsdom draws no page: it knows
 * neither where a row stands nor how far a box scrolls.
 *
 * @module
 */
import { onTestFinished, vi } from 'vitest'
import { nextTick } from 'vue'

/**
 * Width of the line above the rows in pixels.
 */
const LINE = 1

/**
 * Room between two rows, and between a row and the edge of the box, in pixels.
 */
const GAP = 8

/**
 * Height of a row whose name needs one line, in pixels.
 */
const ROW_HEIGHT = 44

/**
 * Greatest height of the box with the middle of the sixth row at its edge.
 */
const USUAL_LIMIT = '291px'

/**
 * What the window and the names decide.
 */
interface Drawing {
  /** Greatest height that the CSS gives to the box, or `none` where it knows no box. */
  limit: string
  /** Heights of the rows whose names need more lines, in pixels. */
  rowHeights: Record<string, number>
}

/**
 * How the browser draws the box now.
 */
export const drawing: Drawing = { limit: USUAL_LIMIT, rowHeights: {} }

/**
 * How far the boxes are scrolled.
 */
const places = new WeakMap<Element, number>()

/**
 * Functions that wait for another size of a row, with the rows that they watch.
 */
const watchers = new Map<() => void, Element[]>()

/**
 * Tells of another size, as a browser does when it has drawn the page.
 */
class SizeObserver {
  /**
   * Notes whom to tell.
   *
   * @param tell - Called with every new size.
   */
  constructor(private readonly tell: () => void) {
    watchers.set(tell, [])
  }

  /**
   * Begins to watch a row.
   *
   * @param row - The row.
   */
  observe(row: Element): void {
    watchers.set(this.tell, [...(watchers.get(this.tell) ?? []), row])
  }

  /**
   * Ends the watch of all rows.
   */
  disconnect(): void {
    watchers.delete(this.tell)
  }
}

/**
 * Finds the box on the page.
 *
 * @returns The element around all rows.
 */
export function findBox(): HTMLElement {
  return document.querySelector('.selection-list-scrolling > .field-choices')!
}

/**
 * Measures a row.
 *
 * @param row - Row of the box.
 * @returns Its height in pixels, 0 if it does not show.
 */
function measureRow(row: Element): number {
  if (!row.matches('.field-choice') || row.hasAttribute('data-does-not-fit')) return 0
  return drawing.rowHeights[row.textContent.trim()] ?? ROW_HEIGHT
}

/**
 * Measures rows with the room below each of them.
 *
 * @param rows - Rows of the box.
 * @returns The height of all in pixels.
 */
function measureRows(rows: Element[]): number {
  const heights = rows.map(measureRow).filter((height) => height > 0)
  return heights.reduce((sum, height) => sum + height + GAP, 0)
}

/**
 * Measures where a row begins.
 *
 * @param row - Row of the box.
 * @returns The distance to the top of all rows in pixels.
 */
function measureTop(row: Element): number {
  const rows = [...row.parentElement!.children]
  return GAP + measureRows(rows.slice(0, rows.indexOf(row)))
}

/**
 * Measures the height of everything in a box.
 *
 * @param box - The box.
 * @returns The height in pixels.
 */
function measureContent(box: Element): number {
  return GAP + measureRows([...box.children])
}

/**
 * Finds the greatest height of a box.
 *
 * @param element - The box, or another element.
 * @returns Value of the custom property if the script has set it, otherwise what the CSS gives.
 */
function findLimit(element: Element): string {
  const { style } = element as HTMLElement
  return style.getPropertyValue('--dbf-selection-list-height') || drawing.limit
}

/**
 * Measures how much of its content a box shows.
 *
 * @param box - The box.
 * @returns The height in pixels.
 */
function measureWindow(box: Element): number {
  const limit = parseFloat(findLimit(box))
  return Math.min(measureContent(box), Number.isNaN(limit) ? Infinity : limit - LINE)
}

/**
 * Tells how far a box is scrolled, at most to its end.
 *
 * @param box - The box.
 * @returns The distance in pixels.
 */
function readPlace(box: Element): number {
  return Math.min(places.get(box) ?? 0, measureContent(box) - measureWindow(box))
}

/**
 * Draws a box anew, as a browser does before it tells how large something is. A box that has got higher is no
 * longer scrolled as far as before.
 *
 * @param box - The box.
 */
function draw(box: Element): void {
  places.set(box, readPlace(box))
}

/**
 * Scrolls a box, and tells of it a little later, as a browser does.
 *
 * @param box - The box.
 * @param top - How far to scroll it, in pixels.
 */
function scrollTo(box: Element, top: number): void {
  const placeBefore = readPlace(box)
  places.set(box, Math.max(0, top))
  draw(box)
  if (readPlace(box) !== placeBefore) queueMicrotask(() => box.dispatchEvent(new Event('scroll')))
}

/**
 * Draws every box until the test ends, in a window with room for five rows and a half.
 */
export function drawBoxes(): void {
  Object.assign(drawing, { limit: USUAL_LIMIT, rowHeights: {} })
  const styleSheet = document.createElement('style')
  document.head.append(styleSheet)
  vi.stubGlobal('ResizeObserver', SizeObserver)
  const { getComputedStyle } = window
  vi.spyOn(window, 'getComputedStyle').mockImplementation((element) => {
    styleSheet.textContent = `
      .field-choices { max-block-size: ${findLimit(element)} }
      .field-choice { min-block-size: ${ROW_HEIGHT}px }`
    return getComputedStyle(element)
  })
  const { prototype } = HTMLElement
  vi.spyOn(prototype, 'offsetHeight', 'get').mockImplementation(function (this: Element) {
    draw(this.parentElement!)
    return measureRow(this)
  })
  vi.spyOn(prototype, 'offsetTop', 'get').mockImplementation(function (this: Element) {
    return measureTop(this)
  })
  vi.spyOn(prototype, 'clientTop', 'get').mockReturnValue(LINE)
  vi.spyOn(prototype, 'clientHeight', 'get').mockImplementation(function (this: Element) {
    return measureWindow(this)
  })
  vi.spyOn(prototype, 'scrollHeight', 'get').mockImplementation(function (this: Element) {
    return measureContent(this)
  })
  vi.spyOn(prototype, 'scrollTop', 'get').mockImplementation(function (this: Element) {
    return readPlace(this)
  })
  vi.spyOn(prototype, 'scrollTop', 'set').mockImplementation(function (this: Element, top) {
    scrollTo(this, top)
  })
  onTestFinished(() => {
    styleSheet.remove()
    vi.unstubAllGlobals()
  })
}

/**
 * Lists the rows whose size someone watches.
 *
 * @returns The rows of all watchers.
 */
export function listWatchedRows(): Element[] {
  return [...watchers.values()].flat()
}

/**
 * Tells everyone who watches a row that the names need other room now.
 */
export async function changeRows(): Promise<void> {
  watchers.forEach((_rows, tell) => tell())
  await nextTick()
}

/**
 * Gives the window another height.
 *
 * @param limit - Greatest height that the CSS gives to the box then.
 */
export async function changeWindow(limit: string): Promise<void> {
  drawing.limit = limit
  window.dispatchEvent(new Event('resize'))
  await nextTick()
}
