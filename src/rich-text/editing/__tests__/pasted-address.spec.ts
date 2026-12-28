/**
 * Checks how marked words become a link when people paste an address.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { pasteAddress } from '../pasted-address.ts'
import { openEditor } from './editors.ts'

/**
 * Pastes an address into a text.
 *
 * @param text - Text with signs for what is marked.
 * @param words - What people paste.
 * @returns The text after that, or `undefined` if the words come into the text like any others.
 */
function paste(text: string, words: string): string | undefined {
  const editor = openEditor(text)
  return pasteAddress(editor, words) ? editor.getHTML() : undefined
}

describe('pasteAddress', () => {
  it('makes a link of the words that are marked', () => {
    expect(paste('<p>Zum |W3C| gehen</p>', ' https://w3.org/ ')).toBe(
      '<p>Zum <a href="https://w3.org/">W3C</a> gehen</p>',
    )
  })

  it('completes the address', () => {
    expect(paste('<p>|W3C|</p>', 'www.w3.org')).toBe('<p><a href="https://www.w3.org">W3C</a></p>')
    expect(paste('<p>|Post|</p>', 'a@b.de')).toBe('<p><a href="mailto:a@b.de">Post</a></p>')
  })

  it('puts the address in the place of an old one', () => {
    expect(paste('<p>|https://alt.de|</p>', 'https://neu.de')).toBe(
      '<p><a href="https://neu.de">https://neu.de</a></p>',
    )
  })

  it.each([
    ['nothing is marked', '<p>Eins|</p>', 'https://w3.org/'],
    ['several paragraphs are marked', '<p>|Eins</p><p>Zwei|</p>', 'https://w3.org/'],
    ['the words are no address', '<p>|Eins|</p>', 'Zwei'],
    ['the words may be the name of a file', '<p>|Eins|</p>', 'AGENTS.md'],
    ['the address is not whole', '<p>|Eins|</p>', 'https://'],
    ['there are no words', '<p>|Eins|</p>', ''],
  ])('does nothing if %s', (_, text, words) => {
    expect(paste(text, words)).toBeUndefined()
  })

  it('leaves the caret behind the link', () => {
    const editor = openEditor('<p>|W3C|</p>')
    pasteAddress(editor, 'https://w3.org/')
    expect(editor.state.selection).toMatchObject({ from: 4, to: 4 })
  })
})
