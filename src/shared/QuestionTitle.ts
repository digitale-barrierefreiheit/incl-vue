/**
 * Title of a page that asks a single question, which labels the field or the group at the same time.
 *
 * @module
 */
import { h, type FunctionalComponent } from 'vue'

/**
 * Puts a question into the main heading of the page if the page asks nothing else. Standing there as a title and once
 * more as a label, it would be read out twice.
 *
 * @param props - What the component shows.
 * @param props.asPageTitle - Whether the question is the title of the page.
 * @param context - Context of the component.
 * @param context.slots - The question, as its default slot.
 * @returns The question, in a heading or as it is.
 */
export const QuestionTitle: FunctionalComponent<{
  /** Whether the question is the title of the page. */
  asPageTitle: boolean
}> = ({ asPageTitle }, { slots }) => (asPageTitle ? h('h1', slots.default?.()) : slots.default?.())

QuestionTitle.props = ['asPageTitle']
