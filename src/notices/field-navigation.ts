/**
 * Leads people from an error summary to the field that an error is about.
 *
 * @module
 */

/**
 * Finds the element that shows a control with its label, its hint and its error message.
 *
 * @param control - Control that a link names.
 * @returns The field or the group around the control, or the control itself without one.
 */
function findField(control: HTMLElement): HTMLElement {
  return control.closest<HTMLElement>('.field-group, .field') ?? control
}

/**
 * Finds the control in a field that can take the focus.
 *
 * @param control - Control that a link names.
 * @returns The control itself, or the first available one of its group if it has become unavailable
 *   since the link was written; `null` without one.
 */
function findAvailableControl(control: HTMLElement): HTMLElement | null {
  if (!control.matches(':disabled')) return control
  return findField(control).querySelector<HTMLElement>('input:enabled')
}

/**
 * Tells whether a control lies below the window. Of a long text area only the beginning counts.
 *
 * @param control - Control with the focus.
 * @returns Whether the control, or its first half of a window, is out of sight.
 */
function liesBelowWindow(control: HTMLElement): boolean {
  const { top, height } = control.getBoundingClientRect()
  return top + Math.min(height, window.innerHeight / 2) > window.innerHeight
}

/**
 * Shows a field from its label on and moves the focus to its control. Browsers would scroll to the
 * control alone, and leave its label and its error message out of sight. In a window that is too low
 * for both, the control comes first.
 *
 * @param id - Id of the control, or of the first available one of a group.
 * @returns Whether the page has such a control and it can take the focus.
 */
export function goToField(id: string): boolean {
  const namedControl = document.getElementById(id)
  const control = namedControl && findAvailableControl(namedControl)
  if (!control) return false
  findField(control).scrollIntoView()
  control.focus({ preventScroll: true, focusVisible: true })
  if (liesBelowWindow(control)) control.scrollIntoView({ block: 'nearest' })
  return true
}
