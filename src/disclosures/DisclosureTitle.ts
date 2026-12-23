/**
 * Words in the title of a disclosure.
 *
 * @module
 */
import { h, type FunctionalComponent } from 'vue'
import { TrimmedWords } from '../shared/TrimmedWords.ts'
import type { SectionHeadingLevel } from './accordion-sections.ts'

/**
 * Shows the words of a title, as a heading if the disclosure is a section of an accordion.
 *
 * @param props - What the component shows.
 * @param props.headingLevel - Level of the heading, or none for a disclosure on its own.
 * @param context - Context of the component.
 * @param context.slots - The words, as its default slot.
 * @returns The words, without a space around them.
 */
export const DisclosureTitle: FunctionalComponent<{
  /** Level of the heading, or none for a disclosure on its own. */
  headingLevel?: SectionHeadingLevel
}> = ({ headingLevel }, { slots }) => {
  const words = h(TrimmedWords, null, slots)
  return headingLevel ? h(`h${headingLevel}`, words) : words
}

DisclosureTitle.props = ['headingLevel']
