/**
 * Room that the names of Tabs have. Where their column gets narrow or wide, as when people zoom or turn their
 * phone, the names turn into links above all sections, or back. Nobody who reads loses their place or the focus.
 *
 * @module
 */
import { nextTick, onBeforeUnmount, onMounted, type ShallowRef } from 'vue'
import { holdEnd, holdNames, holdPart } from './kept-place.ts'
import type { Reader } from './reader.ts'
import type { ReadPart } from './reading-place.ts'
import { findParts, hasRoomForTabs, type TabsParts } from './tabs-parts.ts'
import type { TabsState } from './tabs-state.ts'

/**
 * Lets the Tabs that are being set up follow the room that their names have.
 *
 * @param frame - Element around the Tabs.
 * @param state - How the Tabs show.
 * @param state.selected - Id of the chosen section.
 * @param state.areTabs - Whether the names stand beside each other as tabs.
 * @param state.groupId - Id of the section that holds the focus itself while the names are links.
 * @param reader - Someone who reads the Tabs.
 */
export function useTabsRoom(
  frame: Readonly<ShallowRef<HTMLElement | null>>,
  { selected, areTabs, groupId }: TabsState,
  reader: Reader,
): void {
  /**
   * Moves the focus to a section, which takes it only as a group while the names are links.
   *
   * @param section - Section that people read.
   */
  async function focusSection(section: HTMLElement): Promise<void> {
    if (!areTabs.value) groupId.value = section.id
    await nextTick()
    section.focus({ preventScroll: true })
  }

  /**
   * Puts what people read back in its place. The names belong to the title of a section as soon as they stand
   * right above it. The focus comes along if it would stay behind, on a name out of sight or in a section that
   * nobody reads.
   *
   * @param parts - Parts of the Tabs.
   * @param section - Section that people read.
   * @param part - What they looked at.
   * @param focused - Name, link or section that had the focus.
   */
  async function keepPlace(
    parts: TabsParts,
    section: HTMLElement,
    part: ReadPart,
    focused: HTMLElement | null,
  ): Promise<void> {
    const isTitle = part.element === section.firstElementChild
    const seesNames = part.element === parts.list || (isTitle && areTabs.value)
    if (seesNames) holdNames(parts.list, part.top)
    else holdPart(part)
    const isInSight = section.contains(focused) || (seesNames && parts.list.contains(focused))
    if (focused && !isInSight) await focusSection(section)
  }

  /**
   * Turns the names into tabs, with the section open that people read, or into links.
   *
   * @param parts - Parts of the Tabs.
   * @param hasRoom - Whether the names have room beside each other.
   */
  async function turnNames(parts: TabsParts, hasRoom: boolean): Promise<void> {
    const place = reader.recall()
    const { bottom } = parts.frame.getBoundingClientRect()
    const focused = parts.frame.querySelector<HTMLElement>(':focus-visible, .tab:focus')
    const focusedSection = parts.sections.find((section) => section === document.activeElement)
    if (hasRoom && place) selected.value = place.section.id
    groupId.value = hasRoom ? undefined : focusedSection?.id
    areTabs.value = hasRoom
    await nextTick()
    if (place?.part) await keepPlace(parts, place.section, place.part, focused)
    else if (place?.end !== undefined) holdEnd(parts.frame, place.end > 0 ? place.end : bottom)
  }

  /**
   * Adapts the Tabs to the width of their column. They have none while the app keeps them for later.
   */
  async function adapt(): Promise<void> {
    if (!frame.value!.isConnected) return
    const parts = findParts(frame.value!)
    const hasRoom = hasRoomForTabs(parts)
    if (hasRoom !== areTabs.value) await turnNames(parts, hasRoom)
    reader.noteNewWidth()
  }

  let column: ResizeObserver | undefined
  onMounted(() => {
    column = new ResizeObserver(adapt)
    column.observe(findParts(frame.value!).list)
    void adapt()
  })
  onBeforeUnmount(() => column?.disconnect())
}
