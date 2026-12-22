/**
 * Model that a group of checkboxes shares with the checkboxes inside it.
 *
 * @module
 */
import { getCurrentInstance, inject, provide, type InjectionKey, type Ref } from 'vue'
import { hasProp } from '../shared/node-props.ts'

/**
 * Key of the values that are chosen in a group with a model.
 */
const CHECKED_VALUES: InjectionKey<Ref<string[]>> = Symbol('checked values')

/**
 * Shares the model of the group that is being set up with its checkboxes. In a group without a
 * model, every checkbox has one of its own.
 *
 * @param values - Values of the chosen checkboxes.
 */
export function shareCheckedValues(values: Ref<string[]>): void {
  const group = getCurrentInstance()
  if (group && hasProp(group.vnode, 'modelValue')) provide(CHECKED_VALUES, values)
}

/**
 * Finds the model that the checkbox that is being set up changes.
 *
 * @param isChecked - Model of the checkbox itself.
 * @returns The values of its group if the group has a model, otherwise its own model.
 */
export function useCheckedModel(isChecked: Ref<boolean>): Ref<string[]> | Ref<boolean> {
  return inject(CHECKED_VALUES, undefined) ?? isChecked
}
