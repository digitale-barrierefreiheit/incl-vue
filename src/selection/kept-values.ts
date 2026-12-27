/**
 * Options that keep their rows in a selection list although people have given them up. If a row went away
 * under the pointer, a second click would hit the next one.
 *
 * @module
 */
import { shallowRef, watch, type Ref } from 'vue'

/**
 * Notes for the component that is being set up what has been chosen since the last change of the list
 * itself.
 *
 * @param getChosenValues - Returns the values that are chosen now.
 * @param getChange - Returns what lets the rows of all other options go as soon as it changes, such as the
 *   words of a search.
 * @returns The values that are chosen or have been since then.
 */
export function useKeptValues(
  getChosenValues: () => string[],
  getChange: () => unknown,
): Readonly<Ref<string[]>> {
  const keptValues = shallowRef(getChosenValues())
  watch(getChosenValues, (chosenValues) => {
    keptValues.value = [...new Set([...keptValues.value, ...chosenValues])]
  })
  watch(getChange, () => {
    keptValues.value = getChosenValues()
  })
  return keptValues
}
