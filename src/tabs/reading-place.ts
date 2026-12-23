/**
 * What someone reads in Tabs, and where it stands in the window. With that it can stay there while the names
 * turn into links above all sections, or back.
 *
 * @module
 */
import { measureTop, SMALLEST_MOVE } from '../shared/held-place.ts'
import type { TabsParts } from './tabs-parts.ts'

/**
 * Part of the window, from its top, in which people read.
 */
export const UPPER_PART = 1 / 3

/**
 * Part of the Tabs that people look at.
 */
export interface ReadPart {
  /** A link with the focus, a paragraph, a title or the list of the names. */
  element: HTMLElement
  /** Distance of its upper edge to the top of the window in pixels. */
  top: number
  /** Its height in pixels. */
  height: number
}

/**
 * Place of someone who reads.
 */
export interface ReadingPlace {
  /** Section that they read, or have read last. */
  section: HTMLElement
  /** What they look at, if that belongs to the Tabs. */
  part: ReadPart | undefined
  /** Lower edge of the Tabs in the window, if they have the whole section behind them. */
  end: number | undefined
}

/**
 * Tells whether an element begins in the window, or right at its upper edge.
 *
 * @param element - Element of the page, if there is one.
 * @returns Whether people see its beginning.
 */
function beginsInWindow(element: Element | null | undefined): boolean {
  if (!element) return false
  const top = measureTop(element)
  return top > -SMALLEST_MOVE && top < window.innerHeight
}

/**
 * Tells whether an element stands where people read.
 *
 * @param element - Element of the page.
 * @returns Whether a part of it is in the upper part of the window.
 */
function reachesUpperPart(element: Element): boolean {
  const { top, bottom } = element.getBoundingClientRect()
  return bottom > 0 && top < window.innerHeight * UPPER_PART
}

/**
 * Tells whether people have just chosen a section and see its title.
 *
 * @param section - One of the sections.
 * @param chosenId - Id of the section that they have chosen, if the choice still counts.
 * @returns Whether they are going to read the section, wherever it stands in the window.
 */
function isChosen(section: HTMLElement, chosenId: string | undefined): boolean {
  return section.id === chosenId && beginsInWindow(section.firstElementChild)
}

/**
 * Finds the link or control in a section on which someone stands who uses the keyboard.
 *
 * @param parts - Parts of the Tabs.
 * @param parts.frame - Element around the sections.
 * @returns The element with the focus, or `null` if it is out of sight.
 */
function findFocused({ frame }: TabsParts): HTMLElement | null {
  const focused = frame.querySelector<HTMLElement>('.tab-panel :focus-visible')
  return beginsInWindow(focused) ? focused : null
}

/**
 * Finds what someone sees first of a section.
 *
 * @param section - One of the sections.
 * @returns The first title or paragraph that is not above the window, or `undefined` if all of them are.
 */
function findFirstInSight(section: HTMLElement): HTMLElement | undefined {
  return ([...section.children] as HTMLElement[]).find(
    (element) => element.getBoundingClientRect().bottom > 0,
  )
}

/**
 * Measures where an element stands in the window.
 *
 * @param element - Element of the page.
 * @returns The element with its place.
 */
function describePart(element: HTMLElement): ReadPart {
  const { top, height } = element.getBoundingClientRect()
  return { element, top, height }
}

/**
 * Finds the section that someone reads while all of them stand below each other: the one with the focus of
 * the keyboard, the one that they have just chosen, or the last one that has reached the upper part of the
 * window. If they read something else, it is the one with the focus, on its name or in it.
 *
 * @param parts - Parts of the Tabs.
 * @param chosenId - Id of the section that they have chosen, if the choice still counts.
 * @returns The section, or `undefined` if they read none.
 */
export function findReadSection(
  parts: TabsParts,
  chosenId: string | undefined,
): HTMLElement | undefined {
  const { names, sections } = parts
  const focused = findFocused(parts)
  const { activeElement } = document
  return (
    sections.find((section) => section.contains(focused)) ??
    sections.find((section) => isChosen(section, chosenId)) ??
    sections.findLast(reachesUpperPart) ??
    sections.find(
      (section, position) =>
        section.contains(activeElement) || names[position]?.contains(activeElement),
    )
  )
}

/**
 * Finds what someone looks at: the link on which they stand with the keyboard, else the first paragraph of
 * their section, or the names while these stand right above it.
 *
 * @param parts - Parts of the Tabs.
 * @param section - Section that they read.
 * @param chosenId - Id of the section that they have chosen, if the choice still counts.
 * @returns The part with its place, or `undefined` if they read what stands above or below the Tabs.
 */
function findReadPart(
  parts: TabsParts,
  section: HTMLElement,
  chosenId: string | undefined,
): ReadPart | undefined {
  const { list, sections } = parts
  const focused = findFocused(parts)
  if (focused) return describePart(focused)
  const first = findFirstInSight(section)
  const isRead = first && (reachesUpperPart(first) || isChosen(section, chosenId))
  const isBelowNames = section === sections[0] && beginsInWindow(list)
  if (isRead && !isBelowNames) return describePart(first)
  return reachesUpperPart(list) ? describePart(list) : undefined
}

/**
 * Describes the place of someone who reads.
 *
 * @param parts - Parts of the Tabs.
 * @param section - Section that they read, or have read last.
 * @param chosenId - Id of the section that they have chosen, if the choice still counts.
 * @returns Their place, as it is now.
 */
export function describePlace(
  parts: TabsParts,
  section: HTMLElement,
  chosenId: string | undefined,
): ReadingPlace {
  return {
    section,
    part: findReadPart(parts, section, chosenId),
    end: findFirstInSight(section) ? undefined : parts.frame.getBoundingClientRect().bottom,
  }
}
