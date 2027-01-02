/**
 * Page with a navigation, drawn in place of a browser: jsdom knows neither sizes nor places. The navigation
 * stands between a header and a footer, as a column beside the text or in a menu above it. Each of its
 * entries and titles is one row.
 *
 * @module
 */
import { flushPromises, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, vi } from 'vitest'
import type { Router } from 'vue-router'
import { mountExample } from '../../__tests__/examples.ts'

/**
 * Height of an entry or a title in pixels.
 */
export const ROW = 40

/**
 * Heights of what stands above and below the navigation in pixels.
 */
export const FRAME = { header: 150, footer: 200 }

/**
 * Distance in pixels that a column keeps to both edges of the window.
 */
export const EDGE = 16

/**
 * What people see of the page, in pixels. A test may change it.
 */
export interface View {
  /** Height of the window. */
  window: number
  /** Height of the text beside the navigation or below it. */
  text: number
  /** How far the page is scrolled. */
  scrollY: number
  /** How far the column is scrolled. */
  scrollTop: number
  /** Whether the pointer lies on the navigation. */
  hasPointer: boolean
  /** Distance that a column keeps to both edges of the window. */
  edge: number
}

/**
 * The page as people see it when a test begins.
 */
const FIRST_VIEW: View = {
  window: 600,
  text: 3000,
  scrollY: 0,
  scrollTop: 0,
  hasPointer: false,
  edge: EDGE,
}

/**
 * The page as people see it now.
 */
export const view: View = { ...FIRST_VIEW }

/**
 * Style sheet of the page. In a browser the CSS of the design system says that a navigation is a column.
 */
const styleSheet = document.createElement('style')

/**
 * Places the navigation as the CSS of an app does it in a window of this size.
 *
 * @param isBesideText - Whether the navigation stands beside the text, or above it.
 */
function placeNavigation(isBesideText: boolean): void {
  const largest = view.window - 2 * EDGE
  const column = `nav, header { position: sticky; top: ${view.edge}px; max-height: ${largest}px }`
  const rule = `${column} header nav { position: static }`
  styleSheet.textContent = isBesideText ? rule : ''
}

/**
 * Finds the navigation.
 *
 * @returns The navigation on the page.
 */
export function findNavigation(): HTMLElement {
  return document.querySelector('nav')!
}

/**
 * Reads a size that a script has written into the HTML.
 *
 * @param element - Element with the size.
 * @param property - Property of its style.
 * @param size - Size without the property.
 * @returns The size in pixels.
 */
function readSize(element: HTMLElement, property: string, size: number): number {
  const written = parseFloat(element.style.getPropertyValue(property))
  return Number.isNaN(written) ? size : written
}

/**
 * Tells whether a row stands in no closed menu and in no closed group.
 *
 * @param row - Entry or title.
 * @returns Whether people can see it.
 */
function isDrawn(row: Element): boolean {
  const surroundings = row.matches('summary') ? row.parentElement!.parentElement! : row
  return !surroundings.closest('details:not([open])')
}

/**
 * Lists what stands in the navigation.
 *
 * @returns The rows from top to bottom.
 */
function listRows(): Element[] {
  return [...findNavigation().querySelectorAll('a, summary, .navigation-title')].filter(isDrawn)
}

/**
 * Tells whether the navigation stands beside the text, also while a script lets it stick to nothing.
 *
 * @returns Whether it is a column.
 */
function isColumn(): boolean {
  return styleSheet.textContent !== ''
}

/**
 * Measures everything in the navigation.
 *
 * @returns The height of its rows with the room below them.
 */
function measureContent(): number {
  return (
    listRows().length * ROW + (isColumn() ? readSize(findNavigation(), '--dbf-list-room', 0) : 0)
  )
}

/**
 * Measures the navigation, which as a column is never higher than the window.
 *
 * @returns The height of what people can see of it.
 */
function measureHeight(): number {
  const largest = view.window - 2 * EDGE
  const allowed = Math.min(largest, readSize(findNavigation(), '--dbf-list-height', largest))
  return isColumn() ? Math.min(measureContent(), allowed) : measureContent()
}

/**
 * Measures the part of the page between header and footer.
 *
 * @returns The height of the text and of the navigation, beside each other or not.
 */
function measureMiddle(): number {
  const height = measureHeight() + readSize(findNavigation(), 'margin-block-end', 0)
  return isColumn() ? Math.max(view.text, height) : view.text + height
}

/**
 * Measures the page.
 *
 * @returns The height of the whole page, which is never lower than the window.
 */
function measurePage(): number {
  const content = FRAME.header + measureMiddle() + FRAME.footer
  return Math.max(content, view.window, readSize(document.documentElement, 'min-block-size', 0))
}

/**
 * Reads how far the page is scrolled. As in a browser, it moves up as soon as it is too short for its place.
 *
 * @returns The number of pixels above the window.
 */
function readScrollY(): number {
  view.scrollY = Math.min(view.scrollY, measurePage() - view.window)
  return view.scrollY
}

/**
 * Reads how far the column is scrolled. As in a browser, it moves as soon as it is too short for its place.
 *
 * @returns The number of pixels above what people see of it.
 */
function readScrollTop(): number {
  view.scrollTop = Math.max(0, Math.min(view.scrollTop, measureContent() - measureHeight()))
  return view.scrollTop
}

/**
 * Measures where the navigation begins. A column sticks to the window, until the footer pushes it up.
 *
 * @returns The distance to the top of the window in pixels.
 */
function measureStart(): number {
  const start = FRAME.header - readScrollY()
  if (getComputedStyle(findNavigation()).position !== 'sticky') return start
  const height = measureHeight() + readSize(findNavigation(), 'margin-block-end', 0)
  return Math.max(start, Math.min(EDGE, start + measureMiddle() - height))
}

/**
 * Measures where an element of the navigation stands.
 *
 * @param this - The navigation, one of its rows, or a list or a group with some of them.
 * @returns Its place in the window.
 */
function measurePlace(this: Element): DOMRect {
  if (this === findNavigation()) return new DOMRect(0, measureStart(), 200, measureHeight())
  const rows = listRows()
  const own = rows.filter((row) => this.contains(row))
  if (!own[0]) return new DOMRect()
  const top = measureStart() - readScrollTop() + rows.indexOf(own[0]) * ROW
  return new DOMRect(0, top, 200, own.length * ROW)
}

/**
 * Lets people scroll the page.
 *
 * @param top - Number of pixels above the window.
 */
export function scrollPage(top: number): void {
  view.scrollY = top
  window.dispatchEvent(new Event('scroll'))
}

/**
 * Waits until the browser has drawn the next picture and has told everybody what has opened or closed.
 */
export async function waitForPicture(): Promise<void> {
  await new Promise((resolve) => requestAnimationFrame(resolve))
  await new Promise((resolve) => setTimeout(resolve))
  await flushPromises()
}

/**
 * Draws the page of every test of a file.
 */
export function useDrawnPage(): void {
  beforeEach(() => {
    Object.assign(view, FIRST_VIEW)
    document.head.append(styleSheet)
    const { matches } = Element.prototype
    const element = HTMLElement.prototype
    element.checkVisibility = function (this: HTMLElement) {
      return isDrawn(this)
    }
    vi.spyOn(window, 'innerHeight', 'get').mockImplementation(() => view.window)
    vi.spyOn(window, 'scrollY', 'get').mockImplementation(readScrollY)
    vi.spyOn(window, 'scrollTo').mockImplementation((options) => {
      view.scrollY = (options as ScrollToOptions).top!
    })
    vi.spyOn(element, 'getBoundingClientRect').mockImplementation(measurePlace)
    vi.spyOn(element, 'clientHeight', 'get').mockImplementation(measureHeight)
    vi.spyOn(element, 'scrollHeight', 'get').mockImplementation(function (this: HTMLElement) {
      return this === document.documentElement ? measurePage() : measureContent()
    })
    vi.spyOn(element, 'scrollTop', 'get').mockImplementation(readScrollTop)
    vi.spyOn(element, 'scrollTop', 'set').mockImplementation((top) => {
      view.scrollTop = top
      readScrollTop()
    })
    vi.spyOn(element, 'matches').mockImplementation(function (this: Element, selector) {
      return selector === ':hover' ? view.hasPointer : matches.call(this, selector)
    })
  })

  afterEach(async () => {
    scrollPage(0)
    await waitForPicture()
    styleSheet.remove()
    document.documentElement.removeAttribute('style')
    Reflect.deleteProperty(HTMLElement.prototype, 'checkVisibility')
  })
}

/**
 * What stands in a navigation, and what its template uses.
 */
export interface Content {
  /** Template with the lists and groups. */
  template: string
  /** Values that the template uses. */
  state?: Record<string, unknown>
  /** Router of the app, if it has one. */
  router?: Router
}

/**
 * Shows a navigation.
 *
 * @param attributes - Attributes of the navigation.
 * @param content - What stands in it.
 * @returns The navigation.
 */
async function mountNavigation(
  attributes: string,
  { template, state, router }: Content,
): Promise<VueWrapper> {
  const navigation = mountExample(
    `<DbfNavigation label="Kapitel" ${attributes}>${template}</DbfNavigation>`,
    state,
    router ? [router] : [],
  )
  await flushPromises()
  return navigation
}

/**
 * Shows a navigation as a column beside the text.
 *
 * @param content - What stands in the column.
 * @returns The column.
 */
export function mountColumn(content: Content): Promise<VueWrapper> {
  placeNavigation(true)
  return mountNavigation('', content)
}

/**
 * Shows a navigation as a menu above the text.
 *
 * @param content - What stands in the menu.
 * @returns The navigation with its menu.
 */
export function mountMenu(content: Content): Promise<VueWrapper> {
  placeNavigation(false)
  return mountNavigation('menu-title="Kapitel"', content)
}

/**
 * Gives the window another size.
 *
 * @param isBesideText - Whether the navigation stands beside the text then, or above it.
 * @param height - Height of the window in pixels.
 */
export async function resizeWindow(isBesideText: boolean, height = view.window): Promise<void> {
  view.window = height
  placeNavigation(isBesideText)
  window.dispatchEvent(new Event('resize'))
  await flushPromises()
}

/**
 * Reads which rows people see as a whole at the start of the page.
 *
 * @returns The words of each.
 */
export function listSeen(): string[] {
  const top = findNavigation().getBoundingClientRect().top
  const bottom = Math.min(top + measureHeight(), view.window)
  return listRows()
    .filter((row) => {
      const place = row.getBoundingClientRect()
      return place.top >= top && place.bottom <= bottom
    })
    .map(({ textContent }) => textContent.trim())
}
