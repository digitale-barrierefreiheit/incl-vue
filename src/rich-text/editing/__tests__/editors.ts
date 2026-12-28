/**
 * Editors on a page for the tests of what the editor does with a text.
 *
 * @module
 */
import { Editor, type Content, type Extensions } from '@tiptap/core'
import type { Node } from '@tiptap/pm/model'
import { onTestFinished } from 'vitest'
import { TEXT_PARTS } from '../text-parts.ts'

/**
 * Signs in a sample that stand for the caret, or for the beginning and the end of what is marked.
 */
const MARKED_PLACES = /\|/

/**
 * Finds the first sign for a place in the text of an editor, and takes it out.
 *
 * @param editor - The editor.
 * @returns The place, or nothing if no sign is left.
 */
function takeOutSign(editor: Editor): number | undefined {
  let place: number | undefined
  editor.state.doc.descendants((node, start) => {
    const index = node.text?.search(MARKED_PLACES) ?? -1
    if (place === undefined && index >= 0) place = start + index
  })
  if (place === undefined) return undefined
  const change = editor.state.tr.delete(place, place + 1).setMeta('addToHistory', false)
  editor.view.dispatch(change)
  return place
}

/**
 * Marks what the signs in the text of an editor stand for, and takes them out.
 *
 * @param editor - The editor.
 */
function placeCaret(editor: Editor): void {
  const from = takeOutSign(editor)
  const to = takeOutSign(editor) ?? from
  if (from !== undefined) editor.commands.setTextSelection({ from, to: to! })
}

/**
 * Opens an editor on the page and closes it after the test.
 *
 * @param text - Its text, mostly as HTML. A `|` in it stands for the caret, and two of them stand around what is marked.
 * @param extensions - What the editor consists of beside the parts of a text.
 * @returns The editor.
 */
export function openEditor(text: Content, extensions: Extensions = []): Editor {
  const mount = document.body.appendChild(document.createElement('div'))
  const editor = new Editor({
    element: { mount },
    content: text,
    extensions: [...extensions, ...TEXT_PARTS],
    injectCSS: false,
    enableInputRules: false,
    enablePasteRules: ['link'],
  })
  onTestFinished(() => {
    editor.destroy()
    mount.remove()
  })
  placeCaret(editor)
  return editor
}

/**
 * Editor whose text has changed.
 */
interface ChangedEditor {
  /** The editor with the new text. */
  editor: Editor
  /** The old text. */
  before: Node
}

/**
 * Opens an editor whose text has changed.
 *
 * @param before - The old text as HTML.
 * @param now - The new text as HTML, with a sign for the caret if it matters.
 * @returns The editor, and what stood there before.
 */
export function openChangedEditor(before: string, now: string): ChangedEditor {
  const editor = openEditor(before)
  const { doc } = editor.state
  editor.commands.setContent(now)
  placeCaret(editor)
  return { editor, before: doc }
}

/**
 * Presses a key in the text of an editor.
 *
 * @param editor - The editor.
 * @param key - Name of the key.
 * @param modifiers - Keys that are held meanwhile.
 * @returns The event, which tells whether the editor has answered it.
 */
export function pressKey(
  editor: Editor,
  key: string,
  modifiers?: KeyboardEventInit,
): KeyboardEvent {
  const press = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...modifiers })
  editor.view.dom.dispatchEvent(press)
  return press
}
