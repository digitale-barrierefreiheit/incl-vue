/**
 * Words of the label of a field or of the legend of a group.
 *
 * @module
 */
import { h, type FunctionalComponent } from 'vue'

/**
 * Shows the words of a label and marks them if nobody has to answer.
 *
 * @param props - What the component shows.
 * @param props.words - Words of the label.
 * @param props.optional - Whether people may leave the question unanswered.
 * @returns The words, followed by the mark of an optional question.
 */
export const LabelWords: FunctionalComponent<{
  /** Words of the label. */
  words: string
  /** Whether people may leave the question unanswered. */
  optional: boolean
}> = ({ words, optional }) =>
  optional ? [words, ' ', h('span', { class: 'field-optional' }, '(freiwillig)')] : words

LabelWords.props = ['words', 'optional']
