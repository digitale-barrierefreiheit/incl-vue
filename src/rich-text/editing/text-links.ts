/**
 * Links in a text: finds the one that people are about to change, puts one in and takes one out.
 *
 * @module
 */
import { getMarkRange, type ChainedCommands, type Editor, type Range } from '@tiptap/core'
import type { EditorState } from '@tiptap/pm/state'
import { endStep } from './commands.ts'

/**
 * Link in a text.
 */
export interface TextLink {
  /** Its address, or an empty text if there is no link yet. */
  address: string
  /** Its words, or an empty text if there are none yet. */
  words: string
}

/**
 * Link with its place in the text, or the place where one shall come.
 */
export interface PlacedLink extends TextLink, Range {}

/**
 * Finds the link in which the caret stands or something is marked. If there is none, one can come in the place of what
 * is marked, or at the caret.
 *
 * @param state - The text, and what is marked in it.
 * @returns The link, or the place for one.
 */
export function findLink({ doc, schema, selection }: EditorState): PlacedLink {
  const type = schema.marks.link!
  const link = getMarkRange(selection.$from, type)
  const isInLink = link !== undefined && selection.to <= link.to
  const { from, to } = isInLink ? link : selection
  const mark = isInLink && type.isInSet(doc.nodeAt(from)!.marks)
  return {
    from,
    to,
    address: mark ? (mark.attrs.href as string) : '',
    words: doc.textBetween(from, to, ' '),
  }
}

/**
 * Changes a place in a text, as a step of its own. The caret stands behind it after that, so that people can go on
 * writing there.
 *
 * @param editor - Editor with the text.
 * @param place - The place.
 * @param change - Adds the change to a chain.
 */
function changePlace(
  editor: Editor,
  { from, to }: Range,
  change: (chain: ChainedCommands) => ChainedCommands,
): void {
  endStep(editor)
  change(editor.chain().setTextSelection({ from, to })).run()
  endStep(editor)
  editor.commands.setTextSelection(editor.state.selection.to)
}

/**
 * Puts a link into a text, or gives another address or other words to one. Words that stay the same also stay bold or
 * English.
 *
 * @param editor - Editor with the text.
 * @param place - Place of the link.
 * @param link - Address and words that it shall have.
 */
export function putLink(editor: Editor, place: PlacedLink, { address, words }: TextLink): void {
  const attrs = { href: address }
  const text = { type: 'text', text: words, marks: [{ type: 'link', attrs }] }
  const hasSameWords = words === place.words.trim()
  changePlace(editor, place, (chain) =>
    hasSameWords ? chain.setLink(attrs) : chain.insertContent(text),
  )
}

/**
 * Takes a link out of a text. Its words stay.
 *
 * @param editor - Editor with the text.
 * @param place - Place of the link.
 */
export function removeLink(editor: Editor, place: Range): void {
  changePlace(editor, place, (chain) => chain.unsetLink())
}
