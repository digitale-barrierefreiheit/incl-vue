/**
 * The Tab key in the open list of a dropdown. In a list that the page draws, browsers close the list
 * and drop the option with the focus without a word, although they take it in a list of their own.
 *
 * @module
 */
import { hasModifier } from '../shared/modifier-keys.ts'

/**
 * Tells whether someone moves on with the Tab key alone, and nothing else has answered the key.
 *
 * @param event - Key that someone presses.
 * @returns Whether the focus is about to move on.
 */
function movesOn(event: KeyboardEvent): boolean {
  return event.key === 'Tab' && !event.defaultPrevented && !hasModifier(event)
}

/**
 * Chooses the option with the focus when someone moves on with the Tab key, and tells whatever
 * listens to the dropdown about it, as after every other choice.
 *
 * @param event - Key that someone presses in the dropdown or its list.
 */
export function chooseOnTab(event: KeyboardEvent): void {
  const option = event.target
  if (!movesOn(event) || !(option instanceof HTMLOptionElement) || option.selected) return
  const dropdown = option.closest('select')
  option.selected = true
  dropdown?.dispatchEvent(new Event('input', { bubbles: true }))
  dropdown?.dispatchEvent(new Event('change', { bubbles: true }))
}
