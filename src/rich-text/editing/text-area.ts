/**
 * Text area of a form, whose place the editor has taken. It stays there without being seen, holds the text as HTML and
 * sends it.
 *
 * @module
 */
import type { Editor } from '@tiptap/core'
import { tellOfOtherText } from '../other-text.ts'
import { keepText, type KeptText } from './kept-text.ts'

/**
 * Lets a text area follow an editor. Every change tells the form about itself with an `input` event, as if people wrote
 * in the text area.
 *
 * @param editor - Editor that shows the text already.
 * @param area - The text area, which holds the text as the app has stored it.
 * @param end - Signal that comes when the editor leaves the page.
 * @returns What the form sends.
 */
export function fillTextArea(
  editor: Editor,
  area: HTMLTextAreaElement,
  end: AbortSignal,
): KeptText {
  const kept = keepText(editor, area.value)

  /**
   * Looks whether the browser has put another text into the text area.
   */
  function lookForOtherText(): void {
    tellOfOtherText(area, kept.read())
  }

  editor.on('update', () => {
    area.value = kept.read()
    area.dispatchEvent(new Event('input', { bubbles: true }))
  })
  window.addEventListener('pageshow', lookForOtherText, { signal: end })
  document.addEventListener('reset', () => setTimeout(() => end.aborted || lookForOtherText()), {
    signal: end,
  })
  return kept
}
