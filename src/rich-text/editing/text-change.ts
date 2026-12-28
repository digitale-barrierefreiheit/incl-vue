/**
 * Finds the place at which „Rückgängig“ or „Wiederholen“ has changed a text. People have to be led there and to hear
 * what stands there now.
 *
 * @module
 */
import type { Node } from '@tiptap/pm/model'
import { EditorState, TextSelection } from '@tiptap/pm/state'

/**
 * What has changed between two versions of a text.
 */
export interface TextChange {
  /** Place where it begins, in both versions. */
  from: number
  /** Place where it ends in the new text. */
  to: number
  /** The old text, in which the first letter of the change is marked. */
  before: EditorState
  /** The new text, in which the first letter of the change is marked. */
  now: EditorState
}

/**
 * Marks a single letter in a text. What is valid for it is valid for the whole change.
 *
 * @param doc - The text.
 * @param from - Place before the letter. At the end of a paragraph, nothing is marked.
 * @returns The text with this mark.
 */
function markLetter(doc: Node, from: number): EditorState {
  const { $from } = TextSelection.near(doc.resolve(Math.min(from, doc.content.size)))
  const end = Math.min($from.pos + 1, $from.end())
  return EditorState.create({ doc, selection: TextSelection.create(doc, $from.pos, end) })
}

/**
 * Compares two versions of a text.
 *
 * If a word is gone that stood there twice, as in „und und“, nobody knows which one. The end of the change then seems to
 * lie before its beginning, which is why it moves on by as much.
 *
 * @param before - The old text.
 * @param now - The new text.
 * @returns What has changed, or nothing if they are the same.
 */
export function findTextChange(before: Node, now: Node): TextChange | undefined {
  const from = before.content.findDiffStart(now.content)
  if (from === null) return undefined
  const ends = before.content.findDiffEnd(now.content)!
  const overlap = Math.max(0, from - Math.min(ends.a, ends.b))
  return {
    from,
    to: ends.b + overlap,
    before: markLetter(before, from),
    now: markLetter(now, from),
  }
}
