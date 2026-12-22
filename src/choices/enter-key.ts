/**
 * The Enter key on toggle buttons, segments and switches. They look like something to press, but HTML
 * switches checkboxes and radio buttons with the space bar only, and Enter would send the form.
 *
 * @module
 */

/**
 * Tells whether someone presses the Enter key alone, and nothing else has answered it.
 *
 * @param event - Key that someone presses.
 * @returns Whether the key is meant for the control.
 */
function pressesEnter({ key, defaultPrevented, ctrlKey, altKey, metaKey }: KeyboardEvent): boolean {
  return key === 'Enter' && !defaultPrevented && !ctrlKey && !altKey && !metaKey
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
