/**
 * Keys with which people write and use the buttons of the editor.
 *
 * @module
 */
import { BUTTONS, type ButtonName } from './buttons.ts'

/**
 * Something that people can do with keys.
 */
export interface Shortcut {
  /** What they want to do, mostly the word of a button. */
  effect: string
  /** Symbol of this button. */
  icon?: string
  /** Names of the keys. In a narrow list, a new line can begin between two parts. */
  keys: readonly string[]
}

/**
 * Names the keys for a button.
 *
 * @param name - The button.
 * @param keys - Names of its keys.
 * @returns What people can do with them.
 */
function pressButton(name: ButtonName, ...keys: string[]): Shortcut {
  const { word, icon } = BUTTONS[name]
  return { effect: word, icon, keys }
}

/**
 * Lists everything that people can do with keys.
 *
 * @param hasTooltips - Whether the buttons show symbols alone. The Escape key closes the name of such a symbol first,
 *   which is why the list does not name it as the way back.
 * @returns The list in the order of the toolbar.
 */
export function listShortcuts(hasTooltips: boolean): Shortcut[] {
  return [
    pressButton('undo', 'Strg+Z'),
    pressButton('redo', 'Strg+Y oder Strg+', 'Umschalt+Z'),
    pressButton('heading', 'Umschalt+', 'Alt+2'),
    pressButton('bold', 'Strg+B'),
    pressButton('link', 'Strg+K'),
    pressButton('list', 'Strg+', 'Umschalt+8'),
    pressButton('numbers', 'Strg+', 'Umschalt+7'),
    { effect: 'Zu den Buttons', keys: ['Alt+F10'] },
    {
      effect: 'Zurück in den Text',
      keys: [hasTooltips ? 'Alt+F10' : 'Alt+F10 oder Escape-Taste'],
    },
    { effect: 'Neue Zeile im selben Absatz', keys: ['Umschalt+', 'Eingabetaste'] },
    { effect: 'Liste beenden', keys: ['Eingabetaste in einem leeren Punkt'] },
  ]
}
