/**
 * Finds the field in a dialog to which people go first.
 *
 * @module
 */

/**
 * Finds the first field that is available. A group of radio buttons is a single stop of the Tab key: there it is the
 * chosen one.
 *
 * @param place - Dialog, or a group of choices in it.
 * @returns The field, or `null` without one.
 */
export function findFirstField(place: Element): HTMLElement | null {
  const field = place.querySelector<HTMLElement>(':is(input, select, textarea):enabled')
  const group = field?.closest('.field-group')
  return group?.querySelector<HTMLElement>('[type="radio"]:checked:enabled') ?? field
}

/**
 * Finds the first field with an error.
 *
 * @param dialog - Dialog with fields.
 * @returns The field, or `null` if nothing is wrong.
 */
export function findWrongField(dialog: Element): HTMLElement | null {
  const wrong = dialog.querySelector<HTMLElement>('[aria-invalid="true"]')
  const isGroup = wrong?.matches(':not(input, select, textarea)')
  return isGroup ? findFirstField(wrong!) : wrong
}
