/**
 * Checks how the place is found that has changed between two versions of a text.
 *
 * @module
 */
import type { EditorState } from '@tiptap/pm/state'
import { describe, expect, it } from 'vitest'
import { findTextChange, type TextChange } from '../text-change.ts'
import { openChangedEditor } from './editors.ts'

/**
 * Finds what has changed between two versions of a text.
 *
 * @param before - The old text as HTML.
 * @param now - The new text as HTML.
 * @returns What has changed, or nothing.
 */
function compare(before: string, now: string): TextChange | undefined {
  const versions = openChangedEditor(before, now)
  return findTextChange(versions.before, versions.editor.state.doc)
}

/**
 * Reads the words that are marked in a text.
 *
 * @param state - The text, and what is marked in it.
 * @returns The words.
 */
function readMarked({ doc, selection }: EditorState): string {
  return doc.textBetween(selection.from, selection.to)
}

describe('findTextChange', () => {
  it('finds nothing in the same text', () => {
    expect(compare('<p>Eins</p>', '<p>Eins</p>')).toBeUndefined()
  })

  it('finds words that are new', () => {
    const change = compare('<p>Eins Drei</p>', '<p>Eins Zwei Drei</p>')!
    expect(change).toMatchObject({ from: 6, to: 11 })
    expect(readMarked(change.before)).toBe('D')
    expect(readMarked(change.now)).toBe('Z')
  })

  it('finds the place of words that are gone', () => {
    expect(compare('<p>Eins Zwei Drei</p>', '<p>Eins Drei</p>')).toMatchObject({ from: 6, to: 6 })
  })

  it('finds a place for a word that stood there twice', () => {
    expect(compare('<p>und und da</p>', '<p>und da</p>')).toMatchObject({ from: 5, to: 5 })
    expect(compare('<p>aa</p>', '<p>aaa</p>')).toMatchObject({ from: 3, to: 4 })
  })

  it('finds words that only look different', () => {
    const change = compare('<p>Eins Zwei</p>', '<p>Eins <strong>Zwei</strong></p>')!
    expect(change).toMatchObject({ from: 6, to: 10 })
    expect(readMarked(change.before)).toBe('Z')
    expect(readMarked(change.now)).toBe('Z')
  })

  it('finds a paragraph that has become something else', () => {
    const change = compare('<p>Eins</p><p>Zwei</p>', '<p>Eins</p><h2>Zwei</h2>')!
    expect(change.from).toBe(6)
    expect(readMarked(change.now)).toBe('Z')
  })

  it('finds paragraphs at the end that are gone', () => {
    const change = compare('<p>Eins</p><p>Zwei</p>', '<p>Eins</p>')!
    expect(change).toMatchObject({ from: 6, to: 6 })
    expect(readMarked(change.now)).toBe('')
  })
})
