/**
 * Checks what the form sends for the text of an editor.
 *
 * @module
 */
import type { Editor } from '@tiptap/core'
import { describe, expect, it } from 'vitest'
import { keepText, type KeptText } from '../kept-text.ts'
import { readStoredText } from '../stored-text.ts'
import { openEditor } from './editors.ts'

/**
 * Text from another editor, with something that this one does not have.
 */
const FOREIGN = '<p>Eins</p><blockquote>Zwei</blockquote><img src="bild.png" alt="">'

/**
 * Editor with a stored text.
 */
interface StoredText {
  /** The editor. */
  editor: Editor
  /** What the form sends. */
  kept: KeptText
}

/**
 * Opens an editor with a stored text.
 *
 * @param value - The text as the app has stored it.
 * @returns The editor, and what the form sends.
 */
function open(value: string): StoredText {
  const editor = openEditor(readStoredText(value))
  return { editor, kept: keepText(editor, value) }
}

describe('keepText', () => {
  it('sends the HTML of a text that people have changed', () => {
    const { editor, kept } = open('<p>Eins</p>')
    editor.commands.insertContentAt(5, ' Zwei')
    expect(kept.read()).toBe('<p>Eins Zwei</p>')
  })

  it('sends nothing for an empty text', () => {
    const { editor, kept } = open('<p>Eins</p>')
    editor.commands.clearContent()
    expect(kept.read()).toBe('')
  })

  it('sends a text as it was stored, until people change it', () => {
    expect(open(FOREIGN).kept.read()).toBe(FOREIGN)
    expect(open('Eins\nZwei').kept.read()).toBe('Eins\nZwei')
    expect(open('').kept.read()).toBe('')
  })

  it('sends a text as it was stored again, once people have taken back all of their changes', () => {
    const { editor, kept } = open(FOREIGN)
    editor.commands.insertContentAt(5, ' neu')
    expect(kept.read()).toBe('<p>Eins neu</p><p>Zwei</p>')
    editor.commands.undo()
    expect(kept.read()).toBe(FOREIGN)
  })

  it('takes over another text of the app', () => {
    const { editor, kept } = open('<p>Eins</p>')
    kept.replace(FOREIGN)
    expect(editor.getHTML()).toBe('<p>Eins</p><p>Zwei</p>')
    expect(kept.read()).toBe(FOREIGN)
  })

  it('takes back nothing in a text that the app has replaced', () => {
    const { editor, kept } = open('<p>Eins</p>')
    editor.commands.insertContentAt(5, ' Zwei')
    kept.replace('<p>Drei</p>')
    expect(editor.can().undo()).toBe(false)
  })

  it('leaves everything in its place if the app only writes the same text in another way', () => {
    const { editor, kept } = open('<p>Eins</p>')
    editor.commands.insertContentAt(5, ' Zwei')
    editor.commands.setTextSelection(3)
    kept.replace('<p class="alt">Eins Zwei</p>\n')
    expect(editor.can().undo()).toBe(true)
    expect(editor.state.selection.from).toBe(3)
    expect(kept.read()).toBe('<p class="alt">Eins Zwei</p>\n')
  })

  it('leaves the caret where it is, as far as the other text goes', () => {
    const { editor, kept } = open('<p>Eins Zwei</p>')
    editor.commands.setTextSelection(4)
    kept.replace('<p>Eins Drei</p>')
    expect(editor.state.selection.from).toBe(4)
    kept.replace('<p>E</p>')
    expect(editor.state.selection.from).toBe(2)
  })
})
