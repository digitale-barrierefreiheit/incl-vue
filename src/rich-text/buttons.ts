/**
 * Buttons of the editor, with the words and symbols that they have everywhere.
 *
 * @module
 */

/**
 * What stays on where the caret stands until people switch it off.
 */
export type TextSwitch = 'heading' | 'subheading' | 'bold' | 'english' | 'list' | 'numbers'

/**
 * What a button does with the text at once.
 */
export type TextCommand = 'undo' | 'redo' | TextSwitch

/**
 * What the buttons show at the place where the caret stands.
 */
export interface ButtonStates {
  /** Switches that are on. */
  on: readonly TextSwitch[]
  /** Buttons that can do nothing now. They are gray and say why. */
  gray: readonly TextCommand[]
}

/**
 * What the buttons show: words, symbols alone or both.
 */
export type ButtonLabels = 'words' | 'symbols' | 'both'

/**
 * Button of the editor.
 */
interface EditorButton {
  /** Its word. Screen readers read it, also if people see only the symbol. */
  word: string
  /** Name of its symbol, if there is one that people know. */
  icon?: string
  /** Why it can do nothing for now, if that happens. */
  disabledReason?: string
}

/**
 * Name of a button. „Verlinken“ opens a dialog, all others do something with the text at once.
 */
export type ButtonName = TextCommand | 'link'

/**
 * All buttons by their names.
 */
export const BUTTONS: Readonly<Record<ButtonName, EditorButton>> = {
  undo: {
    word: 'Rückgängig',
    icon: 'undo',
    disabledReason: 'Es gibt nichts rückgängig zu machen.',
  },
  redo: { word: 'Wiederholen', icon: 'redo', disabledReason: 'Es gibt nichts zu wiederholen.' },
  heading: { word: 'Überschrift', icon: 'heading' },
  subheading: {
    word: 'Unterüberschrift',
    icon: 'subheading',
    disabledReason: 'Über diesem Absatz fehlt noch eine Überschrift.',
  },
  bold: { word: 'Fett', icon: 'bold', disabledReason: 'Überschriften sind immer fett.' },
  english: { word: 'Englisch' },
  link: { word: 'Verlinken', icon: 'link' },
  list: { word: 'Liste', icon: 'list' },
  numbers: { word: 'Nummerierung', icon: 'list-numbered' },
}

/**
 * Switches for lists, which stand at the end of the toolbar.
 */
export const LISTS: readonly TextSwitch[] = ['list', 'numbers']

/**
 * Lists the switches for paragraphs and words.
 *
 * @param subheadings - Whether the editor has a button for subheadings.
 * @param english - Whether it has a button for English words.
 * @returns The switches in the order of the toolbar.
 */
export function listStyles(subheadings: boolean, english: boolean): TextSwitch[] {
  return ['heading', subheadings && 'subheading', 'bold', english && 'english'].filter(
    (name): name is TextSwitch => name !== false,
  )
}
