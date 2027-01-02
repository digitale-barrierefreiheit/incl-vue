/**
 * Writing in a code field: the gap before a new group comes with the first digit of that group and goes with it.
 *
 * The field writes as a keyboard does and only at the end of the code, so that the caret stays where it is and people can
 * undo everything as in any other field. Browsers offer only `execCommand()` for that, which they all know although it is
 * called obsolete.
 *
 * @module
 */
import { isCodeOfDigits, showGroups } from './code-groups.ts'

/**
 * Last digit of a code that stands alone in its group, with the gap before it.
 */
const LONELY_DIGIT = / \d$/

/**
 * Deletes the last digit together with the gap before it, if it stands alone in its group.
 *
 * @param field - Field with the caret at its end.
 * @param written - Text before the caret.
 * @param groupSize - Number of digits in a group.
 * @returns Whether that has happened. Otherwise the browser deletes the digit alone.
 */
function deleteWithGap(field: HTMLInputElement, written: string, groupSize: number): boolean {
  const isGrouped = written === showGroups(field.value, groupSize)
  if (!isGrouped || !LONELY_DIGIT.test(written)) return false
  field.setSelectionRange(written.length - 2, written.length)
  return document.execCommand('delete')
}

/**
 * Writes digits with the gaps that belong before and between them. Whoever writes gaps or dashes of their own keeps them.
 *
 * @param written - Text before the caret.
 * @param added - Digits that come behind it.
 * @param groupSize - Number of digits in a group.
 * @returns Whether that has happened. Otherwise the browser writes them as they are.
 */
function insertWithGaps(written: string, added: string, groupSize: number): boolean {
  const text = written + added
  if (!/\d/.test(added) || !isCodeOfDigits(text)) return false
  const code = showGroups(text, groupSize)
  if (code === text || !code.startsWith(written)) return false
  return document.execCommand('insertText', false, code.slice(written.length))
}

/**
 * Sets and removes gaps while people write at the end of a code. Where they drag a text to, only the browser knows.
 *
 * @param event - What is about to change in the field.
 * @param groupSize - Number of digits in a group.
 */
export function writeInGroups(event: InputEvent, groupSize: number): void {
  const { target, inputType, data, cancelable, isComposing } = event
  const field = target as HTMLInputElement
  const isAtEnd = field.selectionEnd === field.value.length
  if (!cancelable || isComposing || inputType === 'insertFromDrop' || !isAtEnd) return

  const written = field.value.slice(0, field.selectionStart!)
  const isDone =
    inputType === 'deleteContentBackward'
      ? deleteWithGap(field, written, groupSize)
      : insertWithGaps(written, data ?? '', groupSize)
  if (isDone) event.preventDefault()
}

/**
 * Tells whether a program has filled in the field, such as the browser itself, and not a person with a keyboard.
 *
 * @param event - What has changed in the field.
 * @returns Whether the whole code is there at once.
 */
export function isFilledIn(event: Event): boolean {
  const { inputType } = event as InputEvent
  return !inputType || inputType === 'insertReplacementText'
}
