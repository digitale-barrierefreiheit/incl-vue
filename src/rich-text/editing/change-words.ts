/**
 * Tells people who do not see the text what „Rückgängig“ or „Wiederholen“ has changed in it.
 *
 * @module
 */
import { getAttributes } from '@tiptap/core'
import type { EditorState } from '@tiptap/pm/state'
import { BUTTONS, type TextSwitch } from '../buttons.ts'
import { listSwitchedOn } from './commands.ts'
import type { TextChange } from './text-change.ts'

/**
 * Number of words that people hear at most. In a long paragraph, some of them stand before the change.
 */
const WORDS = 12

/**
 * Number of words before the change that people hear in a long paragraph.
 */
const WORDS_BEFORE = 3

/**
 * Names the switch that is on or off again.
 *
 * @param change - What has changed.
 * @param switches - Switches that the editor has.
 * @returns A sentence, or an empty text if none has changed.
 */
function describeSwitch({ before, now }: TextChange, switches: readonly TextSwitch[]): string {
  const wereOn = listSwitchedOn(before, switches)
  const areOn = listSwitchedOn(now, switches)
  const changed = switches.filter((name) => wereOn.includes(name) !== areOn.includes(name))
  const name = changed.find((other) => areOn.includes(other)) ?? changed[0]
  if (!name) return ''
  const state = areOn.includes(name) ? 'eingeschaltet' : 'ausgeschaltet'
  return `„${BUTTONS[name].word}“ ist wieder ${state}.`
}

/**
 * Tells what has become of a link.
 *
 * @param change - What has changed.
 * @returns A sentence, or an empty text if there was no link and is none.
 */
function describeLink({ before, now }: TextChange): string {
  const [old, address] = [before, now].map(
    (state) => getAttributes(state, 'link').href as string | undefined,
  )
  if (old === address) return ''
  if (old && address) return `Der Link führt wieder zu ${address}.`
  return `Der Link ist wieder ${address ? 'da' : 'weg'}.`
}

/**
 * Reads the words that stand now where the text has changed.
 *
 * @param from - Place where the change begins.
 * @param state - The text with its caret, which stands at the change.
 * @returns A sentence.
 */
function readWords(from: number, { selection }: EditorState): string {
  const { parent } = selection.$head
  const { size } = parent.content

  /**
   * Reads the paragraph up to a place.
   *
   * @param end - The place.
   * @returns Its words.
   */
  const readTo = (end: number): string[] => parent.textBetween(0, end, ' ', ' ').split(' ')

  const place = Math.min(Math.max(from - selection.$head.start(), 0), size)
  const index = readTo(place).length - 1
  const first = index < WORDS - WORDS_BEFORE ? 0 : index - WORDS_BEFORE
  const words = readTo(size)
    .slice(first, first + WORDS)
    .join(' ')
  return words ? `Hier steht jetzt: ${words}` : 'Dieser Absatz ist jetzt leer.'
}

/**
 * Describes what has changed. If other words stand there now, they say enough.
 *
 * @param change - What has changed.
 * @param state - The text with its caret, which stands at the change.
 * @param switches - Switches that the editor has.
 * @returns One sentence or several.
 */
export function describeChange(
  change: TextChange,
  state: EditorState,
  switches: readonly TextSwitch[],
): string {
  const hasSameWords = change.before.doc.textContent === change.now.doc.textContent
  const looks = hasSameWords ? [describeSwitch(change, switches), describeLink(change)] : []
  return [...looks, readWords(change.from, state)].filter(Boolean).join(' ')
}
