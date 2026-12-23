/**
 * What Tabs share with the sections inside them.
 *
 * @module
 */
import { inject, provide, type InjectionKey, type Ref } from 'vue'
import type { SectionHeadingLevel } from '../shared/heading.ts'

/**
 * How a section shows: below a row of tabs as the open one or a closed one, or below a list of links like
 * every other text. There it is a group while it holds the focus itself.
 */
export type SectionState = 'open' | 'closed' | 'text' | 'group'

/**
 * What all sections have in common.
 */
export interface TabSections {
  /** Level of their headings. */
  headingLevel: Ref<SectionHeadingLevel>
  /** Tells how the section with an id shows. */
  stateOf: (id: string) => SectionState
  /** Opens the section with an id, in which the browser has found something. */
  reveal: (id: string) => void
}

/**
 * Key of what the sections have in common.
 */
const TAB_SECTIONS: InjectionKey<TabSections> = Symbol('tab sections')

/**
 * Derives the id of a name from that of its section, so that each of them can refer to the other.
 *
 * @param sectionId - Id of the section.
 * @returns Id of the link or tab with the name.
 */
export function deriveNameId(sectionId: string): string {
  return `${sectionId}-tab`
}

/**
 * Shares with the sections inside the Tabs that are being set up what they have in common.
 *
 * @param sections - What the sections have in common.
 */
export function shareTabSections(sections: TabSections): void {
  provide(TAB_SECTIONS, sections)
}

/**
 * Finds what the section that is being set up has in common with the others.
 *
 * @returns What the sections have in common.
 * @throws If the section stands on its own, because then it has no name.
 */
export function useTabSections(): TabSections {
  const sections = inject(TAB_SECTIONS, undefined)
  if (sections) return sections
  throw new Error('A `DbfTab` stands in `DbfTabs`, which show its name.')
}
