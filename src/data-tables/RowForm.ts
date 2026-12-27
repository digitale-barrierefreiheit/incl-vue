/**
 * Form that sends the chosen rows of a data table.
 *
 * @module
 */
import { h, type FunctionalComponent } from 'vue'

/**
 * Puts a form around a table with whose rows people can do something, and shows any other table as it is. Browsers must
 * not restore the choice: some of them only know the places of the check marks, where other rows may stand now.
 *
 * @param props - What the component has to know.
 * @param props.hasActions - Whether people can do something with the rows.
 * @param context - Context of the component.
 * @param context.slots - The table with everything about its rows, as its default slot.
 * @returns The table, in a form if it needs one.
 */
export const RowForm: FunctionalComponent<{
  /** Whether people can do something with the rows. */
  hasActions: boolean
}> = ({ hasActions }, { slots }) =>
  hasActions
    ? h('form', { method: 'post', autocomplete: 'off' }, slots.default?.())
    : slots.default?.()

RowForm.props = ['hasActions']
