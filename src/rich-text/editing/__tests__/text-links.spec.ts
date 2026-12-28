/**
 * Checks links in a text: which one people are about to change, and how one comes into the text and out of it again.
 *
 * @module
 */
import type { Editor } from '@tiptap/core'
import { describe, expect, it } from 'vitest'
import { findLink, putLink, removeLink } from '../text-links.ts'
import { openEditor } from './editors.ts'

/**
 * Link to the W3C with signs for what is marked.
 *
 * @param words - Words of the link.
 * @returns The link as HTML.
 */
function writeLink(words: string): string {
  return `<a href="https://w3.org/">${words}</a>`
}

/**
 * Puts a link where people are in a text.
 *
 * @param text - Text with signs for what is marked.
 * @param address - Address of the link.
 * @param words - Words of the link.
 * @returns The editor after that.
 */
function put(text: string, address: string, words: string): Editor {
  const editor = openEditor(text)
  putLink(editor, findLink(editor.state), { address, words })
  return editor
}

describe('findLink', () => {
  it('finds the words that are marked and no address if there is no link', () => {
    expect(findLink(openEditor('<p>Zum |W3C| gehen</p>').state)).toEqual({
      from: 5,
      to: 8,
      address: '',
      words: 'W3C',
    })
  })

  it('finds neither words nor an address at a caret in a text without links', () => {
    expect(findLink(openEditor('<p>Zum| W3C</p>').state)).toMatchObject({ address: '', words: '' })
  })

  it.each(['|W3C', 'W3|C', 'W3C|', 'W|3|C', '|W3C|'])(
    'finds the whole link in which people are: %s',
    (words) => {
      expect(findLink(openEditor(`<p>Zum ${writeLink(words)}</p>`).state)).toEqual({
        from: 5,
        to: 8,
        address: 'https://w3.org/',
        words: 'W3C',
      })
    },
  )

  it('finds what is marked if that goes beyond the link', () => {
    const { state } = openEditor(`<p>Zum ${writeLink('W|3C')} gehen|</p>`)
    expect(findLink(state)).toMatchObject({ address: '', words: '3C gehen' })
  })

  it('finds the words of several paragraphs', () => {
    const { state } = openEditor('<p>|Eins</p><p>Zwei|</p>')
    expect(findLink(state)).toMatchObject({ words: 'Eins Zwei' })
  })
})

describe('putLink', () => {
  it('makes a link of the words that are marked', () => {
    const editor = put('<p>Zum |W3C| gehen</p>', 'https://w3.org/', 'W3C')
    expect(editor.getHTML()).toBe(`<p>Zum ${writeLink('W3C')} gehen</p>`)
  })

  it('leaves the words as they are if people have not changed them', () => {
    const editor = put('<p>|Das <strong>W3C</strong> |tagt</p>', '/', 'Das W3C')
    expect(editor.getHTML()).toBe('<p><a href="/">Das <strong>W3C</strong> </a>tagt</p>')
  })

  it('puts a link with other words in the place of what is marked', () => {
    const editor = put('<p>Zum |W3C| gehen</p>', 'https://w3.org/', 'Konsortium')
    expect(editor.getHTML()).toBe(`<p>Zum ${writeLink('Konsortium')} gehen</p>`)
  })

  it('puts a link at the caret', () => {
    const editor = put('<p>Zum | gehen</p>', 'https://w3.org/', 'W3C')
    expect(editor.getHTML()).toBe(`<p>Zum ${writeLink('W3C')} gehen</p>`)
  })

  it('gives another address to a link', () => {
    const editor = put(`<p>Zum ${writeLink('W|3C')}</p>`, '/fest', 'W3C')
    expect(editor.getHTML()).toBe('<p>Zum <a href="/fest">W3C</a></p>')
  })

  it('leaves the caret behind the link, so that people go on writing without it', () => {
    const editor = put('<p>Zum |W3C|</p>', 'https://w3.org/', 'W3C')
    editor.view.dispatch(editor.state.tr.insertText(' gehen'))
    expect(editor.getHTML()).toBe(`<p>Zum ${writeLink('W3C')} gehen</p>`)
  })

  it('is a step of its own that people take back', () => {
    const editor = openEditor('<p>Eins|</p>')
    editor.view.dispatch(editor.state.tr.insertText(' Zwei '))
    putLink(editor, findLink(editor.state), { address: '/', words: 'Drei' })
    editor.view.dispatch(editor.state.tr.insertText(' Vier'))
    editor.commands.undo()
    editor.commands.undo()
    expect(editor.state.doc.textContent).toBe('Eins Zwei ')
  })
})

describe('removeLink', () => {
  it('leaves the words of the link', () => {
    const editor = openEditor(`<p>Zum ${writeLink('W|3C')} gehen</p>`)
    removeLink(editor, findLink(editor.state))
    expect(editor.getHTML()).toBe('<p>Zum W3C gehen</p>')
    expect(editor.state.selection).toMatchObject({ from: 8, to: 8 })
  })
})
