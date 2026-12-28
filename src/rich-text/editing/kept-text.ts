/**
 * What the form sends for the text of an editor. Until people change something, that is the text as it was stored, with
 * everything that this editor does not have.
 *
 * @module
 */
import { createDocument, type Editor } from '@tiptap/core'
import type { Node } from '@tiptap/pm/model'
import { EditorState, Selection } from '@tiptap/pm/state'
import { readStoredText } from './stored-text.ts'

/**
 * Text that the form sends.
 */
export interface KeptText {
  /** Reads it as it is now. */
  read: () => string
  /** Replaces it with another one, which comes from the app and not from people. */
  replace: (value: string) => void
}

/**
 * Shows another text in an editor. The caret stays where it is as far as the text goes, and people cannot take back
 * what they have done to the old one.
 *
 * @param editor - The editor.
 * @param doc - The other text.
 */
function showText({ state, view }: Editor, doc: Node): void {
  const caret = doc.resolve(Math.min(state.selection.head, doc.content.size))
  const { plugins } = state
  view.updateState(EditorState.create({ doc, plugins, selection: Selection.near(caret, -1) }))
}

/**
 * Keeps what the form sends for an editor.
 *
 * @param editor - Editor that shows a stored text already.
 * @param value - This text as it is stored.
 * @returns What the form sends.
 */
export function keepText(editor: Editor, value: string): KeptText {
  /**
   * Text as it was stored, and what the editor shows of it.
   */
  let stored = { value, doc: editor.state.doc }

  /**
   * Reads what the form sends now.
   *
   * @returns The text as it was stored if nothing is different, otherwise as HTML. An empty text has none.
   */
  function read(): string {
    if (editor.state.doc.eq(stored.doc)) return stored.value
    return editor.isEmpty ? '' : editor.getHTML()
  }

  /**
   * Takes over another text from the app. If only its HTML is written in another way, people notice nothing.
   *
   * @param other - The other text.
   */
  function replace(other: string): void {
    const doc = createDocument(readStoredText(other), editor.schema)
    stored = { value: other, doc }
    if (!doc.eq(editor.state.doc)) showText(editor, doc)
  }

  return { read, replace }
}
