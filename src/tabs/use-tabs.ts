/**
 * Behavior of Tabs: which section is open, how people choose one, and what the address of the page says.
 *
 * @module
 */
import {
  computed,
  nextTick,
  onActivated,
  onMounted,
  shallowRef,
  watch,
  type Ref,
  type ShallowRef,
} from 'vue'
import { useMovements } from './movements.ts'
import { followReader } from './reader.ts'
import { useSectionAddress } from './section-address.ts'
import { deriveNameId, type SectionState } from './tab-sections.ts'
import { findParts } from './tabs-parts.ts'
import { useTabsRoom } from './tabs-room.ts'
import type { TabsState } from './tabs-state.ts'

/**
 * What the Tabs that are being set up show, and what they do.
 */
export interface Tabs extends TabsState {
  /** Whether the scripts of the page have arrived. From then on they show and hide the sections, not the CSS. */
  hasScript: Ref<boolean>
  /** Tells how the section with an id shows. */
  stateOf: (id: string) => SectionState
  /** Opens the section that people choose with its name, by a click or a key, which they may hold. */
  choose: (id: string, isKeyHeld: boolean) => Promise<void>
  /** Ends a choice with a key that people have held. */
  releaseKey: () => void
  /** Shows a part of the page, if it stands in one of the sections. */
  reveal: (id: string | undefined) => Promise<void>
  /** Notes what people read now. */
  look: () => void
}

/**
 * Lets the Tabs that are being set up behave as the manual describes it.
 *
 * @param frame - Element around the Tabs.
 * @param sectionIds - Ids of the sections in their order.
 * @param selected - Id of the section that people or the app have chosen.
 * @returns What the Tabs show, and what they do.
 */
export function useTabs(
  frame: Readonly<ShallowRef<HTMLElement | null>>,
  sectionIds: Ref<string[]>,
  selected: Ref<string | undefined>,
): Tabs {
  const [areTabs, hasScript, groupId] = [shallowRef(false), shallowRef(false), shallowRef<string>()]
  const openId = computed(
    () => sectionIds.value.find((id) => id === selected.value) ?? sectionIds.value[0],
  )
  const state: TabsState = { selected, openId, areTabs, groupId }
  const address = useSectionAddress(reveal)
  const reader = followReader(frame, state, address.read)
  let holdsKey = false

  /**
   * Finds the section in which a part of the page stands.
   *
   * @param id - Id of the part, if there is one.
   * @returns The section, or `undefined` if the part stands elsewhere.
   */
  function findSectionAround(id: string | undefined): HTMLElement | undefined {
    const part = id === undefined ? null : document.getElementById(id)
    return findParts(frame.value!).sections.find((section) => section.contains(part))
  }

  /**
   * Shows a part of the page to which a link or the search of the browser leads. The browser itself cannot
   * scroll there while the section is closed.
   *
   * @param id - Id of the part, or `undefined` for the whole page.
   */
  async function reveal(id: string | undefined): Promise<void> {
    const section = findSectionAround(id)
    const isClosed = section !== undefined && stateOf(section.id) === 'closed'
    if (section) selected.value = section.id
    await nextTick()
    if (isClosed) document.getElementById(id!)?.scrollIntoView()
    reader.noteChoice()
  }

  /**
   * Tells how a section shows.
   *
   * @param id - Id of the section.
   * @returns The state of the section.
   */
  function stateOf(id: string): SectionState {
    if (areTabs.value) return id === openId.value ? 'open' : 'closed'
    return id === groupId.value ? 'group' : 'text'
  }

  /**
   * Opens the section that people choose with its name.
   *
   * @param id - Id of the section.
   * @param isKeyHeld - Whether they hold the key, and pass many sections with it.
   */
  async function choose(id: string, isKeyHeld: boolean): Promise<void> {
    selected.value = id
    await nextTick()
    document.getElementById(deriveNameId(id))?.focus()
    holdsKey = isKeyHeld
    if (!holdsKey) finishChoice()
  }

  /**
   * Lets the address name the open section. Safari refuses to change it for every section that people pass.
   */
  function finishChoice(): void {
    holdsKey = false
    if (openId.value !== undefined) address.write(openId.value)
    reader.noteChoice()
  }

  /**
   * Ends a choice with a key that people have held.
   */
  function releaseKey(): void {
    if (holdsKey) finishChoice()
  }

  /**
   * Opens the section to which the address of the page leads, if it leads to one.
   */
  function openAddressedSection(): void {
    selected.value = findSectionAround(address.read())?.id ?? openId.value
  }

  onMounted(() => {
    openAddressedSection()
    hasScript.value = true
  })
  onActivated(openAddressedSection)
  useTabsRoom(frame, state, reader)
  useMovements(frame, reader.look)
  watch(openId, reader.startAnew, { flush: 'post' })
  return { ...state, hasScript, stateOf, choose, releaseKey, reveal, look: reader.look }
}
