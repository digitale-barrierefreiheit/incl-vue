/**
 * What an accordion shares with the disclosures inside it, which are its sections.
 *
 * @module
 */
import { inject, provide, type InjectionKey, type Ref } from 'vue'
import type { HeadingLevel } from '../shared/heading.ts'

/**
 * Level of the headings in the titles of an accordion, which may stand deep in the outline of a page.
 */
export type SectionHeadingLevel = HeadingLevel | 5 | 6

/**
 * What all sections of an accordion have in common.
 */
export interface AccordionSections {
  /** Level of the headings in the titles. */
  headingLevel: Ref<SectionHeadingLevel>
  /**
   * Name by which the browser knows that the areas belong together, and closes one when another opens.
   * Without it, several areas may be open.
   */
  name: Ref<string | undefined>
}

/**
 * Key of what the sections have in common.
 */
const ACCORDION_SECTIONS: InjectionKey<AccordionSections> = Symbol('accordion sections')

/**
 * Shares with the disclosures inside the accordion that is being set up what they have in common.
 *
 * @param sections - What the sections have in common.
 */
export function shareAccordionSections(sections: AccordionSections): void {
  provide(ACCORDION_SECTIONS, sections)
}

/**
 * Finds what the disclosure that is being set up has in common with the other sections.
 *
 * @returns What the sections have in common, or `undefined` for a disclosure on its own.
 */
export function useAccordionSections(): AccordionSections | undefined {
  return inject(ACCORDION_SECTIONS, undefined)
}
