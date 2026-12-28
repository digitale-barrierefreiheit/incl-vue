/**
 * Checks what comes into a text when people paste something or drag it there.
 *
 * @module
 */
import type { Editor } from '@tiptap/core'
import { describe, expect, it, vi } from 'vitest'
import { createPasting } from '../pasting.ts'
import { openEditor } from './editors.ts'

/**
 * What people have copied.
 */
interface Copied {
  /** As HTML. */
  html?: string
  /** As words alone. */
  words?: string
  /** Types of the files. */
  files?: string[]
}

/**
 * Editor into which people have pasted something.
 */
interface PastedInto {
  /** The editor. */
  editor: Editor
  /** What tells screen readers something. */
  say: ReturnType<typeof vi.fn<(sentence: string) => void>>
  /** The event, which tells whether the browser does anything by itself. */
  event: Event
}

/**
 * Lets something reach a text.
 *
 * @param type - Whether people paste or drop it.
 * @param text - Text with signs for what is marked.
 * @param copied - What they have copied.
 * @returns The editor after that.
 */
function bring(type: 'paste' | 'drop', text: string, copied: Copied): PastedInto {
  const say = vi.fn<(sentence: string) => void>()
  const editor = openEditor(text, [createPasting(say)])
  const files = (copied.files ?? []).map((kind) => new File([], 'datei', { type: kind }))
  const kinds: Record<string, string | undefined> = {
    'text/html': copied.html,
    'text/plain': copied.words,
  }
  const data = { files, getData: (kind: string) => kinds[kind] ?? '' }
  const event = new Event(type, { bubbles: true, cancelable: true })
  Object.assign(event, { clipboardData: data, dataTransfer: data, clientX: 0, clientY: 0 })
  vi.spyOn(editor.view, 'posAtCoords').mockReturnValue({ pos: 1, inside: 0, affinity: 1 })
  editor.view.dom.dispatchEvent(event)
  return { editor, say, event }
}

describe('createPasting', () => {
  it('lets a text of this editor stay as it is', () => {
    const html = '<p data-pm-slice="1 1 []">Ein <span lang="en">Skip Link</span></p>'
    const { editor } = bring('paste', '<p>|</p>', { html, words: 'Ein Skip Link' })
    expect(editor.getHTML()).toBe('<p>Ein <span lang="en">Skip Link</span></p>')
  })

  it.each([
    ['<h1>Eins</h1><p style="color: red">Zwei</p>', '<h2>Eins</h2><p>Zwei</p>'],
    ['<p>Ein <span lang="en">Skip Link</span></p>', '<p>Ein Skip Link</p>'],
    ['<h1 data-pm-slice="0 0 []">Eins</h1><p>Zwei</p>', '<h2>Eins</h2><p>Zwei</p>'],
  ])('adopts a text from another program: %s', (html, text) => {
    expect(bring('paste', '<p>|</p>', { html, words: 'Eins' }).editor.getHTML()).toBe(text)
  })

  it('says which pictures do not come along', () => {
    const { editor, say } = bring('paste', '<p>|</p>', { html: '<p>Eins<img src="a.png"></p>' })
    expect(say).toHaveBeenCalledExactlyOnceWith('Das Bild ist nicht mitgekommen.')
    expect(editor.getHTML()).toBe('<p>Eins</p>')
  })

  it('says nothing if everything comes along', () => {
    expect(bring('paste', '<p>|</p>', { html: '<p>Eins</p>' }).say).not.toHaveBeenCalled()
  })

  it.each(['paste', 'drop'] as const)('lets nothing happen for a file alone: %s', (type) => {
    const { editor, say, event } = bring(type, '<p>|Eins|</p>', { files: ['application/pdf'] })
    expect(say).toHaveBeenCalledExactlyOnceWith('Die Datei ist nicht mitgekommen.')
    expect(editor.getHTML()).toBe('<p>Eins</p>')
    expect(event.defaultPrevented).toBe(true)
  })

  it('makes a link of the words that are marked if people paste an address', () => {
    const { editor, say } = bring('paste', '<p>|W3C|</p>', { words: 'https://w3.org/' })
    expect(editor.getHTML()).toBe('<p><a href="https://w3.org/">W3C</a></p>')
    expect(say).toHaveBeenCalledExactlyOnceWith('Link eingefügt.')
  })

  it('makes a link of an address in the pasted words', () => {
    const words = 'Siehe https://w3.org/ und AGENTS.md'
    expect(bring('paste', '<p>|</p>', { words }).editor.getHTML()).toBe(
      '<p>Siehe <a href="https://w3.org/">https://w3.org/</a> und AGENTS.md</p>',
    )
  })

  it('makes no list of a pasted date', () => {
    const { editor } = bring('paste', '<p>|</p>', { words: '1. Januar' })
    expect(editor.getHTML()).toBe('<p>1. Januar</p>')
  })
})
