/**
 * Keys that press the buttons of the editor while people write, so that the same happens as after a click.
 *
 * @module
 */
import { Extension, isMacOS } from '@tiptap/core'
import { keydownHandler } from '@tiptap/pm/keymap'
import { Plugin } from '@tiptap/pm/state'
import type { ButtonName } from '../buttons.ts'

/**
 * Presses a button of the editor.
 */
type PressButton = (name: ButtonName) => void

/**
 * Buttons by their keys. „Mod“ is the command key on a Mac and the control key everywhere else. On German keyboards,
 * Ctrl+Alt+2 writes the sign „²“, which is why a heading has other keys here than in many programs.
 */
const KEYS: Readonly<Record<string, ButtonName>> = {
  'Mod-z': 'undo',
  'Mod-y': 'redo',
  'Shift-Mod-z': 'redo',
  [isMacOS() ? 'Cmd-Alt-2' : 'Shift-Alt-2']: 'heading',
  'Mod-b': 'bold',
  'Mod-k': 'link',
  'Mod-Shift-8': 'list',
  'Mod-Shift-7': 'numbers',
}

/**
 * Buttons that the menu of the browser or a gesture presses, by what the browser calls it.
 */
const INPUTS: Readonly<Record<string, ButtonName>> = {
  historyUndo: 'undo',
  historyRedo: 'redo',
}

/**
 * Connects all keys with their buttons.
 *
 * @param press - What happens with the button of a key.
 * @returns What answers a key in the text.
 */
function answerKeys(press: PressButton): ReturnType<typeof keydownHandler> {
  const bindings = Object.entries(KEYS).map(([keys, name]) => {
    /**
     * Presses the button, and keeps the key from everyone else.
     *
     * @returns That the key is answered.
     */
    const pressButton = (): boolean => {
      press(name)
      return true
    }
    return [keys, pressButton]
  })
  return keydownHandler(Object.fromEntries(bindings))
}

/**
 * Lets keys press the buttons of an editor. While people hold the keys, only steps back and forth go on: everything else
 * would be switched on and off up to 30 times a second.
 *
 * @param press - Presses a button.
 * @returns The part of the editor that does so.
 */
export function createButtonKeys(press: PressButton): Extension {
  const answerPress = answerKeys(press)
  const answerHeld = answerKeys((name) => {
    if (name === 'undo' || name === 'redo') press(name)
  })
  return Extension.create({
    name: 'buttonKeys',
    priority: 1000,
    addProseMirrorPlugins: () => [
      new Plugin({
        props: {
          handleKeyDown: (view, event) => (event.repeat ? answerHeld : answerPress)(view, event),
          handleDOMEvents: {
            beforeinput: (_, input) => {
              const name = INPUTS[input.inputType]
              if (!name) return false
              input.preventDefault()
              press(name)
              return true
            },
          },
        },
      }),
    ],
  })
}
