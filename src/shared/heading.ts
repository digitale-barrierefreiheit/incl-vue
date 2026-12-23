/**
 * Headings inside components, whose level the app chooses.
 *
 * @module
 */

/**
 * Level of a heading: one below the heading of the section in which the component stands.
 */
export type HeadingLevel = 2 | 3 | 4

/**
 * Level of the headings of sections that a component lists, such as those of an accordion. They may stand
 * deep in the outline of a page.
 */
export type SectionHeadingLevel = HeadingLevel | 5 | 6
