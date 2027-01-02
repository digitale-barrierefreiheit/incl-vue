/**
 * Looks of a line of text that people change with the buttons of a bar.
 *
 * @module
 */

/**
 * Look of a line.
 */
export interface LineLook {
  /** What the line is. Only one of these buttons is on at a time, and without any of them it is a paragraph. */
  kind: 'paragraph' | 'heading' | 'list'
  /** Whether it is bold as a text. Headings always are. */
  isBold: boolean
  /** Whether it is italic. */
  isItalic: boolean
}

/**
 * Line before anyone has changed it.
 */
export const PLAIN_LINE: LineLook = { kind: 'paragraph', isBold: false, isItalic: false }

/**
 * Buttons that make something else out of the line.
 */
const KIND_WORDS = { heading: 'Überschrift', list: 'Liste' }

/**
 * Finds the button on which two looks differ.
 *
 * @param before - Look before the step.
 * @param now - Look after it.
 * @returns The words of the button, and whether it is on now.
 */
function findButton(before: LineLook, now: LineLook): [words: string, isOn: boolean] {
  if (now.kind !== 'paragraph' && now.kind !== before.kind) return [KIND_WORDS[now.kind], true]
  if (before.kind !== 'paragraph' && now.kind !== before.kind)
    return [KIND_WORDS[before.kind], false]
  return before.isBold === now.isBold ? ['Kursiv', now.isItalic] : ['Fett', now.isBold]
}

/**
 * Says what has changed after people have taken something back or repeated it.
 *
 * @param before - Look before the step.
 * @param now - Look after it.
 * @returns The sentence for everybody who does not see the change.
 */
export function describeStep(before: LineLook, now: LineLook): string {
  const [words, isOn] = findButton(before, now)
  return `„${words}“ ist wieder ${isOn ? 'eingeschaltet' : 'ausgeschaltet'}.`
}
