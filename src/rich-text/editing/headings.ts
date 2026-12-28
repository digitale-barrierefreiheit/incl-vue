/**
 * Headings in a text.
 *
 * @module
 */
import { isActive, type ChainedCommands } from '@tiptap/core'
import type { EditorState } from '@tiptap/pm/state'

/**
 * Levels of the headings in a text: 2 for a heading, 3 for a subheading.
 */
export type HeadingLevel = 2 | 3

/**
 * Tells whether the caret stands in a heading, or everything that is marked is one.
 *
 * @param state - The text, and what is marked in it.
 * @param level - Level of the heading. Without one, every heading counts.
 * @returns Whether it does.
 */
export function isHeading(state: EditorState, level?: HeadingLevel): boolean {
  return isActive(state, 'heading', level ? { level } : {})
}

/**
 * Tells whether a heading stands above the caret, so that a subheading may stand there.
 *
 * @param state - The text with its caret.
 * @returns Whether one does.
 */
export function hasHeadingAbove({ doc, selection }: EditorState): boolean {
  const lines = doc.children.slice(0, selection.$from.index(0))
  return lines.some(({ attrs }) => attrs.level === 2)
}

/**
 * Turns what is marked into headings, or headings back into paragraphs.
 *
 * @param level - Level of the headings.
 * @returns A function that adds this change to a chain. It has to know whether it is such a heading already.
 */
export function changeHeading(
  level: HeadingLevel,
): (chain: ChainedCommands, isOn: boolean) => ChainedCommands {
  return (chain, isOn) => (isOn ? chain.setParagraph() : chain.clearNodes().setHeading({ level }))
}
