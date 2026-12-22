/**
 * Ids that connect a control with its label, its hint and its error message.
 *
 * @module
 */
import { computed, useId, type ComputedRef } from 'vue'

/**
 * Ids of a control and of everything that is said about it.
 */
export interface ControlIds {
  /** Id of the control, to which its label and the error summary refer. */
  controlId: ComputedRef<string>
  /** Id of its hint. */
  hintId: ComputedRef<string>
  /** Id of its error message. */
  errorId: ComputedRef<string>
}

/**
 * Derives the id of a hint from that of its control, so that a group knows it without asking.
 *
 * @param controlId - Id of the control.
 * @returns Id of the hint.
 */
export function deriveHintId(controlId: string): string {
  return `${controlId}-hint`
}

/**
 * Gives ids to the control that is being set up, the same on the server and in the browser.
 *
 * @param getId - Returns the id that the app gives to the control, if it does.
 * @returns The ids of the control, its hint and its error message.
 */
export function useControlIds(getId: () => string | undefined): ControlIds {
  const generatedId = useId()
  const controlId = computed(() => getId() ?? generatedId)
  return {
    controlId,
    hintId: computed(() => deriveHintId(controlId.value)),
    errorId: computed(() => `${controlId.value}-error`),
  }
}
