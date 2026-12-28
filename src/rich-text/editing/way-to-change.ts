/**
 * Leads people to the place that „Rückgängig“ or „Wiederholen“ has changed.
 *
 * @module
 */
import type { Editor } from '@tiptap/core'
import type { Node } from '@tiptap/pm/model'
import { TextSelection } from '@tiptap/pm/state'
import { findTextChange, type TextChange } from './text-change.ts'

/**
 * Puts the caret where a text has changed, unless it stands there already.
 *
 * @param editor - Editor with the new text.
 * @param before - The old text.
 * @returns What has changed, or nothing if the text is the same.
 */
export function leadToChange(editor: Editor, before: Node): TextChange | undefined {
  const { doc, selection } = editor.state
  const change = findTextChange(before, doc)
  if (change && (selection.from > change.to || selection.to < change.from)) {
    editor.commands.setTextSelection(TextSelection.near(doc.resolve(change.to), -1).from)
  }
  return change
}
