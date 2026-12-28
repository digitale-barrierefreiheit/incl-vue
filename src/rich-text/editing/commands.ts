/**
 * What the buttons of the editor do with a text.
 *
 * @module
 */
import { isActive, type ChainedCommands, type Editor } from '@tiptap/core'
import { closeHistory, redoNoScroll, undoNoScroll } from '@tiptap/pm/history'
import type { Command, EditorState } from '@tiptap/pm/state'
import type { TextCommand, TextSwitch } from '../buttons.ts'
import { changeHeading, hasHeadingAbove, isHeading } from './headings.ts'
import { changeList, isList } from './lists.ts'

/**
 * Adds the change of a button to a chain. Whether the button is on decides about the direction.
 */
type Change = (chain: ChainedCommands, isOn: boolean, editor: Editor) => ChainedCommands

/**
 * Takes a step through the history of a text. It does not scroll, because the place of the change is brought into view
 * later.
 *
 * @param step - Step back or forth.
 * @returns A function that adds the step to a chain.
 */
function takeStep(step: Command): Change {
  return (chain) => chain.command(({ state, dispatch }) => step(state, dispatch))
}

/**
 * What every button changes.
 */
const CHANGES: Readonly<Record<TextCommand, Change>> = {
  undo: takeStep(undoNoScroll),
  redo: takeStep(redoNoScroll),
  heading: changeHeading(2),
  subheading: changeHeading(3),
  bold: (chain) => chain.toggleBold(),
  english: (chain, isOn) =>
    isOn ? chain.unsetMark('language') : chain.setMark('language', { lang: 'en' }),
  list: changeList('bulletList'),
  numbers: changeList('orderedList'),
}

/**
 * Tells of every switch whether it is on where the caret stands. In an editor without a switch for subheadings, the one
 * for headings stands for both.
 */
const SWITCHES: Readonly<
  Record<TextSwitch, (state: EditorState, switches: readonly TextSwitch[]) => boolean>
> = {
  heading: (state, switches) => isHeading(state, switches.includes('subheading') ? 2 : undefined),
  subheading: (state) => isHeading(state, 3),
  bold: (state) => isActive(state, 'bold') || isHeading(state),
  english: (state) => isActive(state, 'language', { lang: /^en/i }),
  list: (state) => isList(state, 'bulletList'),
  numbers: (state) => isList(state, 'orderedList'),
}

/**
 * Tells whether a button can do something, for those that sometimes cannot.
 */
const LIMITS: Readonly<Partial<Record<TextCommand, (editor: Editor) => boolean>>> = {
  undo: (editor) => editor.can().undo(),
  redo: (editor) => editor.can().redo(),
  subheading: ({ state }) => isHeading(state, 3) || hasHeadingAbove(state),
  bold: ({ state }) => !isHeading(state),
}

/**
 * Lists the switches that are on where the caret stands, or for everything that is marked.
 *
 * @param state - The text, and what is marked in it.
 * @param switches - Switches that the editor has.
 * @returns Those of them that are on.
 */
export function listSwitchedOn(state: EditorState, switches: readonly TextSwitch[]): TextSwitch[] {
  return switches.filter((name) => SWITCHES[name](state, switches))
}

/**
 * Tells whether a button can do something now.
 *
 * @param command - What it stands for.
 * @param editor - Editor with the text.
 * @returns Whether it can. Otherwise it is gray and says why.
 */
export function canChange(command: TextCommand, editor: Editor): boolean {
  return LIMITS[command]?.(editor) ?? true
}

/**
 * Ends the step that people take back at once. Otherwise „Rückgängig“ would take along what they have written right
 * before or after.
 *
 * @param editor - Editor with the text.
 */
export function endStep({ state, view }: Editor): void {
  view.dispatch(closeHistory(state.tr))
}

/**
 * Lets a button change the text, as a step of its own.
 *
 * @param command - What the button stands for.
 * @param editor - Editor with the text.
 * @param switches - Switches that the editor has.
 */
export function changeText(
  command: TextCommand,
  editor: Editor,
  switches: readonly TextSwitch[],
): void {
  const switchedOn: TextCommand[] = listSwitchedOn(editor.state, switches)
  endStep(editor)
  CHANGES[command](editor.chain(), switchedOn.includes(command), editor).run()
  endStep(editor)
}
