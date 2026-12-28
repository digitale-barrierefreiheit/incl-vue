/**
 * Checks headings: whether something is one, and how paragraphs become headings and paragraphs again.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { changeHeading, hasHeadingAbove, isHeading, type HeadingLevel } from '../headings.ts'
import { openEditor } from './editors.ts'

/**
 * Turns what is marked into a heading, or back into paragraphs.
 *
 * @param text - Text with signs for what is marked.
 * @param level - Level of the heading.
 * @param isOn - Whether it is such a heading already.
 * @returns The text that comes out.
 */
function change(text: string, level: HeadingLevel, isOn = false): string {
  const editor = openEditor(text)
  changeHeading(level)(editor.chain(), isOn).run()
  return editor.getHTML()
}

describe('isHeading', () => {
  it('knows a heading of any level', () => {
    expect(isHeading(openEditor('<h2>Eins|</h2>').state)).toBe(true)
    expect(isHeading(openEditor('<h3>Eins|</h3>').state)).toBe(true)
    expect(isHeading(openEditor('<p>Eins|</p>').state)).toBe(false)
  })

  it('knows a heading of a certain level', () => {
    expect(isHeading(openEditor('<h3>Eins|</h3>').state, 3)).toBe(true)
    expect(isHeading(openEditor('<h3>Eins|</h3>').state, 2)).toBe(false)
  })
})

describe('hasHeadingAbove', () => {
  it.each([
    ['right below it', '<h2>Anreise</h2><p>Eins|</p>', true],
    ['further down', '<h2>Anreise</h2><p>Eins</p><h3>Bahn</h3><p>Zwei|</p>', true],
    ['in the heading itself', '<h2>Anreise|</h2>', false],
    ['before it', '<p>Eins|</p><h2>Anreise</h2>', false],
    ['below a subheading alone', '<h3>Bahn</h3><p>Eins|</p>', false],
  ])('tells whether a text has a heading above the caret: %s', (_, text, hasOne) => {
    expect(hasHeadingAbove(openEditor(text).state)).toBe(hasOne)
  })
})

describe('changeHeading', () => {
  it('makes a heading of a paragraph', () => {
    expect(change('<p>Anreise|</p><p>Eins</p>', 2)).toBe('<h2>Anreise</h2><p>Eins</p>')
  })

  it('makes a heading of another level', () => {
    expect(change('<h2>Anreise|</h2>', 3)).toBe('<h3>Anreise</h3>')
  })

  it('makes a paragraph again', () => {
    expect(change('<h2>Anreise|</h2>', 2, true)).toBe('<p>Anreise</p>')
  })

  it('takes an entry out of its list, because a list knows no headings', () => {
    const text = '<ul><li>Brot</li><li>Anreise|</li><li>Obst</li></ul>'
    expect(change(text, 2)).toBe(
      '<ul><li><p>Brot</p></li></ul><h2>Anreise</h2><ul><li><p>Obst</p></li></ul>',
    )
  })

  it('makes headings of everything that is marked, without bold words', () => {
    expect(change('<p>|<strong>Eins</strong></p><p>Zwei|</p>', 2)).toBe(
      '<h2>Eins</h2><h2>Zwei</h2>',
    )
  })
})
