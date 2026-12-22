/**
 * What a radio group or a segmented button shares with the choices inside it, of which people choose
 * exactly one.
 *
 * @module
 */
import { inject, provide, type InjectionKey, type Ref } from 'vue'

/**
 * State that belongs to all choices together.
 */
export interface RadioChoices {
  /** Value of the chosen choice, empty as long as none is chosen. */
  chosenValue: Ref<string>
  /** Name by which the browser knows that the choices belong together. */
  name: Ref<string>
  /** Ids of the reasons why segments are not available, which a segmented button tells its group. */
  segmentReasonIds?: Ref<(string | undefined)[]>
}

/**
 * Key of the state that belongs to all choices together.
 */
const RADIO_CHOICES: InjectionKey<RadioChoices> = Symbol('radio choices')

/**
 * Shares the state of the component that is being set up with the choices inside it.
 *
 * @param choices - State that belongs to all choices together.
 */
export function shareRadioChoices(choices: RadioChoices): void {
  provide(RADIO_CHOICES, choices)
}

/**
 * Finds the radio group around the segmented button that is being set up.
 *
 * @returns State of the group, or `undefined` for a segmented button that stands on its own.
 */
export function findRadioGroup(): RadioChoices | undefined {
  return inject(RADIO_CHOICES, undefined)
}

/**
 * Finds the state that the choice that is being set up shares with its neighbors.
 *
 * @returns State that belongs to all choices together.
 * @throws If the choice stands on its own, because then nobody could take it back.
 */
export function useRadioChoices(): RadioChoices {
  const choices = findRadioGroup()
  if (choices) return choices
  throw new Error('A radio button needs a `DbfRadioGroup`, and a segment a `DbfSegmentedButton`.')
}
