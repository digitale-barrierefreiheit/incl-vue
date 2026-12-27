/**
 * The Enter key on toggle buttons, segments and switches. They look like something to press, but HTML
 * switches checkboxes and radio buttons with the space bar only, and Enter would send the form.
 *
 * @module
 */
import { hasModifier } from '../shared/modifier-keys.ts'

/**
 * Tells whether someone presses the Enter key alone, and nothing else has answered it.
 *
 * @param event - Key that someone presses.
 * @returns Whether the key is meant for the control.
 */
function pressesEnter(event: KeyboardEvent): boolean {
  return event.key === 'Enter' && !event.defaultPrevented && !hasModifier(event)
}

/**
 * Switches a control when someone presses Enter on it. A key held down switches once: repeated, it
 * would make the control flicker.
 *
 * @param event - Key that someone presses on the control.
 */
export function switchOnEnter(event: KeyboardEvent): void {
  if (!pressesEnter(event)) return
  event.preventDefault()
  if (!event.repeat) (event.currentTarget as HTMLInputElement).click()
}
