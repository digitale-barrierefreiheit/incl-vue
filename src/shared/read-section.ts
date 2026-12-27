/**
 * Section of a page that someone is reading.
 *
 * @module
 */
import {
  onBeforeUnmount,
  onMounted,
  shallowRef,
  watchPostEffect,
  type Ref,
  type ShallowRef,
} from 'vue'
import { findSectionTitle } from './section-title.ts'

/**
 * Part of the window, from its top, that the title of a section has to reach.
 */
const UPPER_PART = 1 / 3

/**
 * Room in pixels by which browsers may miss the end of a page, because they round.
 */
const TOLERANCE = 2

/**
 * Tells whether the page is scrolled to its end.
 *
 * @returns Whether nothing of the page is left below the window.
 */
function isAtEnd(): boolean {
  const { scrollHeight } = document.documentElement
  return window.scrollY + window.innerHeight >= scrollHeight - TOLERANCE
}

/**
 * Finds the section that someone is reading: the last one whose title has reached the upper part of the
 * window, and at the end of the page always the last one, whose title may never get so far.
 *
 * @param sectionIds - Ids of the sections. The page may lack some of them.
 * @returns Id of the section, or `undefined` above the first one.
 */
function findReadSection(sectionIds: string[]): string | undefined {
  const sections = sectionIds
    .flatMap((id) => {
      const title = findSectionTitle(id)
      return title ? [{ id, top: title.getBoundingClientRect().top }] : []
    })
    .toSorted((one, other) => one.top - other.top)
  const reached = sections.filter(({ top }) => top < window.innerHeight * UPPER_PART)
  return (reached.length > 0 && isAtEnd() ? sections : reached).at(-1)?.id
}

/**
 * Follows which section of the page someone is reading.
 *
 * @param sectionIds - Ids of the sections to which a navigation leads.
 * @returns Id of the section, or `undefined` above the first one and on the server.
 */
export function useReadSection(sectionIds: Ref<string[]>): ShallowRef<string | undefined> {
  const readSectionId = shallowRef<string>()
  let nextLook = 0

  /**
   * Looks which section it is now.
   */
  function look(): void {
    readSectionId.value = findReadSection(sectionIds.value)
  }

  /**
   * Looks again before the browser draws the next picture, however often the page scrolls until then.
   */
  function lookSoon(): void {
    cancelAnimationFrame(nextLook)
    nextLook = requestAnimationFrame(look)
  }

  watchPostEffect(look)
  onMounted(() => {
    window.addEventListener('scroll', lookSoon, { capture: true, passive: true })
    window.addEventListener('resize', lookSoon)
  })
  onBeforeUnmount(() => {
    window.removeEventListener('scroll', lookSoon, { capture: true })
    window.removeEventListener('resize', lookSoon)
    cancelAnimationFrame(nextLook)
  })
  return readSectionId
}
