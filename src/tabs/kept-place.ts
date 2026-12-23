/**
 * Keeps the place of someone who reads although everything has moved, because the names have turned into links
 * above all sections, or back.
 *
 * @module
 */
import { holdAt } from '../shared/held-place.ts'
import { UPPER_PART, type ReadPart } from './reading-place.ts'

/**
 * Moves a place into the part of the window in which people read.
 *
 * @param top - Distance to the top of the window in pixels.
 * @returns The distance, or the closest one in that part.
 */
function moveIntoUpperPart(top: number): number {
  return Math.min(Math.max(top, 0), window.innerHeight * UPPER_PART)
}

/**
 * Holds the names where people see them, or saw the title of the section below.
 *
 * @param list - List of the names.
 * @param top - Distance to the top of the window in pixels.
 */
export function holdNames(list: HTMLElement, top: number): void {
  holdAt(list, moveIntoUpperPart(top))
}

/**
 * Holds what people read. Of a paragraph that began above the window the same share stays above it, although
 * its height has changed.
 *
 * @param part - A link, a paragraph or a title, as they saw it before.
 */
export function holdPart({ element, top, height }: ReadPart): void {
  const share = top / height
  holdAt(element, top < 0 ? share * element.getBoundingClientRect().height : moveIntoUpperPart(top))
}

/**
 * Holds the text below the Tabs.
 *
 * @param frame - Element around the Tabs.
 * @param end - Distance of its lower edge to the top of the window in pixels.
 */
export function holdEnd(frame: HTMLElement, end: number): void {
  holdAt(frame, end - frame.getBoundingClientRect().height)
}
