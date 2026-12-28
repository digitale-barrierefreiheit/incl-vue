/**
 * Checks what a text can contain, and which keys its parts know by themselves.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { openEditor, pressKey } from './editors.ts'

/**
 * Reads what an editor makes of a text.
 *
 * @param text - The text as HTML.
 * @returns The text that it keeps.
 */
function read(text: string): string {
  return openEditor(text).getHTML()
}

describe('TEXT_PARTS', () => {
  it.each([
    ['paragraphs', '<p>Eins</p><p>Zwei</p>'],
    ['headings of both levels', '<h2>Anreise</h2><h3>Mit der Bahn</h3><p>Gleis 3</p>'],
    ['lists', '<ul><li><p>Brot</p></li><li><p>Obst</p></li></ul>'],
    ['lists with numbers', '<ol><li><p>Eins</p></li><li><p>Zwei</p></li></ol>'],
    ['bold words', '<p>Um <strong>12 Uhr</strong></p>'],
    ['lines in a paragraph', '<p>Eins<br>Zwei</p>'],
    ['links', '<p><a href="https://w3.org/">W3C</a></p>'],
    ['English words', '<p>Eine <span lang="en">Skip Link</span></p>'],
    ['words of other languages', '<p><span lang="fr">Bonjour</span></p>'],
    ['links in headings', '<h2><a href="/fest">Das Fest</a></h2>'],
    ['English words in headings', '<h2><span lang="en">Web Accessibility</span></h2>'],
  ])('knows %s', (_, text) => {
    expect(read(text)).toBe(text)
  })

  it.each([
    ['colors and fonts', '<p style="color: red"><font face="Arial">Eins</font></p>', '<p>Eins</p>'],
    ['pictures', '<p>Eins<img src="bild.png" alt="Bild"></p>', '<p>Eins</p>'],
    ['bold words in headings', '<h2><strong>Eins</strong></h2>', '<h2>Eins</h2>'],
    ['the title of a page', '<h1>Eins</h1>', '<p>Eins</p>'],
    ['German as another language', '<p><span lang="de">Eins</span></p>', '<p>Eins</p>'],
    [
      'numbers from which a list counts',
      '<ol start="3"><li>Eins</li></ol>',
      '<ol><li><p>Eins</p></li></ol>',
    ],
    ['kinds of numbers', '<ol type="a"><li>Eins</li></ol>', '<ol><li><p>Eins</p></li></ol>'],
  ])('does not know %s', (_, text, kept) => {
    expect(read(text)).toBe(kept)
  })

  it('lets every link open in the same tab', () => {
    const link =
      '<a href="https://w3.org/" target="_blank" rel="noopener" class="blau" title="W3C">W3C</a>'
    expect(read(`<p>${link}</p>`)).toBe('<p><a href="https://w3.org/">W3C</a></p>')
  })

  it('knows no link that runs a script', () => {
    expect(read('<p><a href="javascript:alert(1)">Klick</a></p>')).not.toContain('javascript')
  })

  it('begins the next entry of a list with the Enter key, and ends the list in an empty one', () => {
    const editor = openEditor('<ul><li>Brot|</li></ul>')
    pressKey(editor, 'Enter')
    expect(editor.getHTML()).toBe('<ul><li><p>Brot</p></li><li><p></p></li></ul>')
    pressKey(editor, 'Enter')
    expect(editor.getHTML()).toBe('<ul><li><p>Brot</p></li></ul><p></p>')
  })

  it('begins a line in the same paragraph with Shift and the Enter key', () => {
    const editor = openEditor('<p>Eins|Zwei</p>')
    pressKey(editor, 'Enter', { shiftKey: true })
    expect(editor.getHTML()).toBe('<p>Eins<br>Zwei</p>')
  })

  it.each([
    ['Tab', {}],
    ['Tab', { shiftKey: true }],
  ])(
    'leaves the Tab key to the browser, so that nobody is caught in the text',
    (key, modifiers) => {
      const editor = openEditor('<ul><li>Brot</li><li>Obst|</li></ul>')
      const before = editor.getHTML()
      expect(pressKey(editor, key, modifiers).defaultPrevented).toBe(false)
      expect(editor.getHTML()).toBe(before)
    },
  )

  it.each([
    ['2', { ctrlKey: true, altKey: true }],
    ['3', { ctrlKey: true, altKey: true }],
    ['0', { ctrlKey: true, altKey: true }],
  ])('knows no key of its own for headings and paragraphs: %s', (key, modifiers) => {
    const editor = openEditor('<h2>Eins|</h2>')
    expect(pressKey(editor, key, modifiers).defaultPrevented).toBe(false)
    expect(editor.getHTML()).toBe('<h2>Eins</h2>')
  })

  it('shows what is marked while the focus is on a button', () => {
    const editor = openEditor('<p>Eins |Zwei| Drei</p>')
    const marked = editor.view.dom.querySelector('.rich-text-editor-selection')
    expect(marked?.textContent).toBe('Zwei')
  })
})
