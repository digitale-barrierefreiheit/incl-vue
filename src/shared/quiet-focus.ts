/**
 * Focus of a row with a checkbox or a radio button that people click. By itself, the browser would scroll until it
 * shows the whole row, also within a box whose edge cuts it: a second click on the same place would then hit another
 * row.
 *
 * @module
 */

/**
 * Tells whether a script can give an input the focus as a click does. In an older browser it would look like
 * a focus that comes from the keyboard.
 *
 * @returns Whether the browser asks for the option.
 */
function canFocusQuietly(): boolean {
  let isAsked = false
  document.createElement('input').focus({
    /**
     * Notes that the browser knows the option. An input beside the page takes no focus.
     *
     * @returns That the focus shall not show.
     */
    get focusVisible() {
      isAsked = true
      return false
    },
  })
  return isAsked
}

/**
 * Gives the input of a clicked row the focus before the browser does. An input that has it already keeps it
 * as it is: the click comes from the keyboard then.
 *
 * @param event - Click on the label around the input.
 */
export function focusClickedRow({ currentTarget }: MouseEvent): void {
  const input = (currentTarget as HTMLLabelElement).control!
  if (input === document.activeElement || !canFocusQuietly()) return
  input.focus({ preventScroll: true, focusVisible: false })
}
