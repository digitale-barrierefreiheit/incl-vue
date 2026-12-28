/**
 * Checks how the caret gets to the place that „Rückgängig“ or „Wiederholen“ has changed.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { leadToChange } from '../way-to-change.ts'
import { openChangedEditor } from './editors.ts'

/**
 * Leads the caret to a change.
 *
 * @param before - The old text as HTML.
 * @param now - The new text as HTML, with a sign for the caret.
 * @returns The place of the caret then, and whether something has changed.
 */
function lead(before: string, now: string): [number, boolean] {
  const versions = openChangedEditor(before, now)
  const change = leadToChange(versions.editor, versions.before)
  return [versions.editor.state.selection.from, change !== undefined]
}

describe('leadToChange', () => {
  it('leads to the end of what has changed', () => {
    expect(lead('<p>Eins</p><p>Drei</p>', '<p>Eins Zwei</p><p>Drei|</p>')).toEqual([10, true])
  })

  it('leaves the caret where it is if it stands in the change already', () => {
    expect(lead('<p>Eins</p>', '<p>Eins Z|wei</p>')).toEqual([7, true])
  })

  it('leaves the caret where it is if nothing has changed', () => {
    expect(lead('<p>Eins</p>', '<p>E|ins</p>')).toEqual([2, false])
  })
})
