/**
 * Answer to a selection list: what people have chosen from its options.
 *
 * @module
 */
import { computed, type ComputedRef, type Ref } from 'vue'
import type { DbfSelectionOption } from './option.ts'

/**
 * What people have chosen, in the forms in which the parts of a list need it.
 */
interface ChosenOptions {
  /** Values of everything that is chosen. */
  chosenValues: ComputedRef<string[]>
  /** Chosen options in the order of the list. */
  chosenOptions: ComputedRef<DbfSelectionOption[]>
}

/**
 * Reads the answer from the model of the list that is being set up.
 *
 * @param model - Model of the list: the chosen values, or a single one.
 * @param getOptions - Returns all options of the list.
 * @returns What is chosen. Values in the model that belong to no option stay there.
 */
export function useAnswer(
  model: Ref<string[] | string>,
  getOptions: () => DbfSelectionOption[],
): ChosenOptions {
  const chosenValues = computed(() => [model.value].flat())
  return {
    chosenValues,
    chosenOptions: computed(() =>
      getOptions().filter(({ value }) => chosenValues.value.includes(value)),
    ),
  }
}

/**
 * Reads which options the browser chooses again when a button clears the form: those that the server has
 * shown as chosen.
 *
 * @param list - Element around the inputs of a list.
 * @returns The values of these options.
 */
export function readFirstAnswer(list: Element): string[] {
  const inputs = [...list.querySelectorAll<HTMLInputElement>('.field-choice > input')]
  return inputs.filter((input) => input.defaultChecked).map((input) => input.value)
}
