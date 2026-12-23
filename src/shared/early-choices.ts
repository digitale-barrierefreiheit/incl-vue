/**
 * Keeps what people choose before the scripts of a page have arrived, or what the browser restores
 * when they come back to it. Vue keeps such a text, but sets checkboxes, radio buttons and dropdowns
 * back to what the server knows.
 *
 * @module
 */
import { nextTick, type Directive } from 'vue'

/**
 * Control with which people choose.
 */
type ChoiceControl = HTMLInputElement | HTMLSelectElement

/**
 * What a control shows: whether it is checked, or the value of the chosen option.
 */
type Choice = boolean | string

/**
 * Early choices by the element around their controls.
 */
const earlyChoices = new WeakMap<Element, Map<ChoiceControl, Choice>>()

/**
 * Ends when all early choices so far have been made again.
 */
let repetitions = Promise.resolve()

/**
 * Reads what a control shows.
 *
 * @param control - Control on the page.
 * @returns The choice.
 */
function readChoice(control: ChoiceControl): Choice {
  return control instanceof HTMLSelectElement ? control.value : control.checked
}

/**
 * Tells whether a control shows something else than in the HTML of the server. A radio button only
 * counts if it is the chosen one, because the browser itself has switched off the other.
 *
 * @param control - Control on the page.
 * @returns Whether someone has made a choice with it.
 */
function holdsEarlyChoice(control: ChoiceControl): boolean {
  if (control instanceof HTMLSelectElement) {
    return [...control.options].some((option) => option.defaultSelected && !option.selected)
  }
  if (control.type === 'radio') return control.checked && !control.defaultChecked
  return control.checked !== control.defaultChecked
}

/**
 * Makes a choice again, as if someone did it now, so that the model and the app learn of it.
 *
 * @param control - Control on the page.
 * @param choice - What the control shall show.
 */
function repeatChoice(control: ChoiceControl, choice: Choice): void {
  if (readChoice(control) === choice) return
  if (control instanceof HTMLSelectElement) control.value = String(choice)
  else control.checked = Boolean(choice)
  control.dispatchEvent(new Event('change', { bubbles: true }))
}

/**
 * Keeps early choices of the controls inside an element. It belongs on the element around all
 * controls with the same model, because a radio button that takes over its state changes the others.
 * The choices are made again one after the other, because the next one needs the model that the last
 * one has changed.
 */
export const vEarlyChoices: Directive<HTMLElement> = {
  created(frame) {
    if (!frame.parentNode) return
    const controls = [...frame.querySelectorAll<ChoiceControl>('input, select')]
    const choices = controls
      .filter(holdsEarlyChoice)
      .map((control) => [control, readChoice(control)] as const)
    earlyChoices.set(frame, new Map(choices))
  },
  mounted(frame) {
    earlyChoices.get(frame)?.forEach((choice, control) => {
      repetitions = repetitions.then(() => {
        repeatChoice(control, choice)
        return nextTick()
      })
    })
  },
}
