/**
 * Someone who reads Tabs. What they read, and where it stands in the window, has to be known before the names
 * turn into links above all sections, or back: then everything has already moved.
 *
 * @module
 */
import type { ShallowRef } from 'vue'
import { measureTop } from '../shared/held-place.ts'
import { followLatestChoice } from './latest-choice.ts'
import { describePlace, findReadSection, type ReadingPlace } from './reading-place.ts'
import { findParts, isSettled } from './tabs-parts.ts'
import type { TabsState } from './tabs-state.ts'

/**
 * What is known of someone who reads Tabs.
 */
export interface Reader {
  /** Returns what they read, and where it stood in the window when they last looked at it. */
  recall: () => ReadingPlace | undefined
  /** Notes what they read now. */
  look: () => void
  /** Notes that they have just chosen a section, which they are going to read. */
  noteChoice: () => void
  /** Notes that everything has moved, although they have not gone anywhere. */
  noteNewWidth: () => void
  /** Forgets what they have read, because another section is open now. */
  startAnew: () => void
}

/**
 * Follows someone who reads Tabs.
 *
 * @param frame - Element around the Tabs.
 * @param state - How the Tabs show.
 * @param state.openId - Id of the open section.
 * @param state.areTabs - Whether the names stand beside each other as tabs.
 * @param readAddress - Reads which section the address of the page names, because people have chosen it.
 * @returns What is known of them.
 */
export function followReader(
  frame: Readonly<ShallowRef<HTMLElement | null>>,
  { openId, areTabs }: TabsState,
  readAddress: () => string | undefined,
): Reader {
  const choice = followLatestChoice()
  let place: ReadingPlace | undefined

  /**
   * Notes what they read now, unless everything has just moved and the HTML has yet to follow. Where all
   * sections show, they decide by reading which of them opens as soon as there is room for tabs.
   */
  function look(): void {
    const parts = frame.value && findParts(frame.value)
    if (!parts || !isSettled(parts)) return
    choice.follow(measureTop(parts.frame))
    const chosenId = choice.counts() ? readAddress() : undefined
    const openSection = parts.sections.find(({ id }) => id === openId.value)
    const section = areTabs.value
      ? openSection
      : (findReadSection(parts, chosenId) ?? place?.section ?? openSection)
    place = section && describePlace(parts, section, chosenId)
  }

  return {
    recall: () => place,
    look,
    noteChoice() {
      choice.renew()
      look()
    },
    noteNewWidth() {
      choice.forgetPlace()
      look()
    },
    startAnew() {
      place = undefined
      look()
    },
  }
}
