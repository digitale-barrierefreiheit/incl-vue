/**
 * Lists in a text.
 *
 * @module
 */
import { isActive, type ChainedCommands, type CommandProps, type Editor } from '@tiptap/core'
import type { EditorState, Transaction } from '@tiptap/pm/state'

/**
 * Kinds of lists, with the names that Tiptap gives them.
 */
export type ListName = 'bulletList' | 'orderedList'

/**
 * Name of an entry of any list.
 */
const ENTRY = 'listItem'

/**
 * Tells whether the caret stands in a list, or everything that is marked does.
 *
 * @param state - The text, and what is marked in it.
 * @param name - Kind of the list.
 * @returns Whether it does.
 */
export function isList(state: EditorState, name: ListName): boolean {
  return isActive(state, name)
}

/**
 * Lists the paragraphs that are marked, from the last to the first, so that a change of one leaves the places of the
 * others as they are.
 *
 * @param change - Change of the text so far.
 * @returns A place in each of them.
 */
function listMarkedParagraphs({ doc, selection }: Transaction): number[] {
  const places: number[] = []
  doc.nodesBetween(selection.from, selection.to, (node, place) => {
    if (node.isTextblock) places.unshift(place + 1)
  })
  return places
}

/**
 * Turns every paragraph that is marked into an entry of its own. Tiptap would put all of them into a single one. What is
 * marked stays marked.
 *
 * @param name - Kind of the list.
 * @param state - Text, and what changes it.
 * @returns Whether it has worked, as Tiptap expects it.
 */
function makeEntries(name: ListName, { chain, tr }: CommandProps): boolean {
  chain().clearNodes().run()
  const marked = tr.selection.getBookmark()
  const stepsBefore = tr.steps.length
  for (const place of listMarkedParagraphs(tr)) {
    chain().setTextSelection(place).toggleList(name, ENTRY).run()
  }
  tr.setSelection(marked.map(tr.mapping.slice(stepsBefore)).resolve(tr.doc))
  return true
}

/**
 * Turns what is marked into a list, or a list back into paragraphs. A list of the other kind changes as a whole. If
 * people have just switched „Fett“ on, it stays on.
 *
 * @param name - Kind of the list.
 * @returns A function that adds this change to a chain. It has to know whether it is such a list already.
 */
export function changeList(
  name: ListName,
): (chain: ChainedCommands, isOn: boolean, editor: Editor) => ChainedCommands {
  const otherName = name === 'bulletList' ? 'orderedList' : 'bulletList'
  return (chain, isOn, { state }) => {
    const { storedMarks } = state
    if (isOn) chain.clearNodes()
    else if (isList(state, otherName)) chain.toggleList(name, ENTRY)
    else chain.command((change) => makeEntries(name, change))
    return chain.command(({ tr }) => Boolean(tr.setStoredMarks(storedMarks)))
  }
}
