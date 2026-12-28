/**
 * Checks how the editor reads a text that an app has stored.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { readStoredText } from '../stored-text.ts'
import { openEditor } from './editors.ts'

/**
 * Reads what people see of a stored text.
 *
 * @param value - The text as the app has stored it.
 * @returns The HTML of the editor.
 */
function show(value: string): string {
  return openEditor(readStoredText(value)).getHTML()
}

describe('readStoredText', () => {
  it('takes over a text of this editor as it is', () => {
    const text = '<h2>Eins</h2><p>Zwei <span lang="en">Three</span></p>'
    expect(readStoredText(text)).toBe(text)
  })

  it('takes over from another editor what it can', () => {
    const text = '<p>Eins</p><blockquote>Zwei</blockquote><img src="bild.png" alt="">'
    expect(show(text)).toBe('<p>Eins</p><p>Zwei</p>')
  })

  it('makes a paragraph of every line that people have written without HTML', () => {
    expect(show('Eins\nZwei < Drei\r\n\nVier')).toBe(
      '<p>Eins</p><p>Zwei &lt; Drei</p><p></p><p>Vier</p>',
    )
  })

  it('makes an empty paragraph of no text', () => {
    expect(show('')).toBe('<p></p>')
  })
})
