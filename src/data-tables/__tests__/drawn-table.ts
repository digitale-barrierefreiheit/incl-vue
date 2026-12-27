/**
 * Data table as a browser draws it with the CSS of the design system. jsdom draws no page: it knows neither how wide or
 * high something is nor what stays in view.
 *
 * @module
 */
import { vi } from 'vitest'
import { nextTick } from 'vue'

/**
 * What the window and the contents decide.
 */
interface Drawing {
  /** Width of the region around the table in pixels. */
  regionWidth: number
  /** Width of the table itself. */
  tableWidth: number
  /** Height of the heads, 0 on a narrow screen, where they are missing. */
  headsHeight: number
  /** Height of the actions without their message. */
  actionsHeight: number
  /** Height of the message, 0 without one. */
  messageHeight: number
  /** Whether the window is so high that heads and actions stay in view. */
  staysInView: boolean
  /** Whether the actions stay at the upper edge of the window, with the heads below them. */
  areActionsAtTop: boolean
}

/**
 * Room between the message and the buttons in pixels.
 */
const GAP = 8

/**
 * Usual table, which fits into its region.
 */
const USUAL: Drawing = {
  regionWidth: 800,
  tableWidth: 800,
  headsHeight: 52,
  actionsHeight: 76,
  messageHeight: 0,
  staysInView: true,
  areActionsAtTop: false,
}

/**
 * How the browser draws the tables now.
 */
export const drawing: Drawing = { ...USUAL }

/**
 * Those who wait for another size, with the elements that they watch.
 */
const observers = new Map<ResizeObserverCallback, Set<Element>>()

/**
 * Tells of another size, as a browser does when it has drawn the page.
 */
class SizeObserver {
  /**
   * Notes whom to tell.
   *
   * @param tell - Called with every new size.
   */
  constructor(private readonly tell: ResizeObserverCallback) {
    observers.set(tell, new Set())
  }

  /**
   * Begins to watch an element.
   *
   * @param element - The element.
   */
  observe(element: Element): void {
    observers.get(this.tell)!.add(element)
  }

  /**
   * Ends the watch of an element.
   *
   * @param element - The element.
   */
  unobserve(element: Element): void {
    observers.get(this.tell)!.delete(element)
  }

  /**
   * Ends the watch of all elements.
   */
  disconnect(): void {
    observers.delete(this.tell)
  }
}

/**
 * Measures how high an element is.
 *
 * @param element - Element of the page.
 * @returns The height in pixels.
 */
function measureHeight(element: Element): number {
  const { headsHeight, actionsHeight, messageHeight } = drawing
  if (element.matches('thead')) return headsHeight
  if (element.matches('.data-table-actions [aria-live]')) return messageHeight
  if (!element.matches('.data-table-actions')) return 0
  return actionsHeight + (messageHeight > 0 ? messageHeight + GAP : 0)
}

/**
 * Finds the styles that decide what stays in view. Heads do so only in a table that fits, and only below the actions if
 * these stand there, too.
 *
 * @param element - Element of the page.
 * @returns The styles as the browser has calculated them.
 */
function readStyles(element: Element): Partial<CSSStyleDeclaration> {
  const { staysInView, areActionsAtTop, actionsHeight } = drawing
  const isHead = element.matches('thead')
  const isActions = element.matches('.data-table-actions')
  const canStay = isActions || (isHead && element.closest('[data-fits]') !== null)
  const start = isHead && areActionsAtTop ? `${actionsHeight}px` : '0px'
  return {
    position: canStay && staysInView ? 'sticky' : 'static',
    insetBlockStart: isHead || areActionsAtTop ? start : 'auto',
    insetBlockEnd: isActions && !areActionsAtTop ? '0px' : 'auto',
    rowGap: `${GAP}px`,
    overflowY: element.getAttribute('data-overflow') ?? 'visible',
  }
}

/**
 * Lets the browser draw tables, at first in their usual size.
 */
export function drawTables(): void {
  Object.assign(drawing, USUAL)
  observers.clear()
  vi.stubGlobal('ResizeObserver', SizeObserver)
  vi.stubGlobal('getComputedStyle', readStyles)
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (
    this: Element,
  ) {
    return measureHeight(this)
  })
  vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockImplementation(() => drawing.tableWidth)
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockImplementation(() => drawing.regionWidth)
}

/**
 * Changes the drawing, and tells those who watch an element with a new size.
 *
 * @param selector - Selector of the element.
 * @param change - What is different now.
 */
export async function resize(selector: string, change: Partial<Drawing> = {}): Promise<void> {
  Object.assign(drawing, change)
  const target = document.querySelector(selector)!
  for (const [tell, elements] of observers) {
    if (elements.has(target)) tell([{ target } as ResizeObserverEntry], {} as ResizeObserver)
  }
  await nextTick()
}

/**
 * Counts who still waits for new sizes.
 *
 * @returns The number of observers.
 */
export function countObservers(): number {
  return observers.size
}
