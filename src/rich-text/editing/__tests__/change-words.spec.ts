/**
 * Checks what people hear after „Rückgängig“ and „Wiederholen“.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import type { TextSwitch } from '../../buttons.ts'
import { describeChange } from '../change-words.ts'
import { findTextChange } from '../text-change.ts'
import { openChangedEditor } from './editors.ts'

/**
 * Switches of the editor.
 */
const SWITCHES: TextSwitch[] = ['heading', 'bold', 'list', 'numbers']

/**
 * Describes what has changed between two versions of a text, with the caret where the change is.
 *
 * @param before - The old text as HTML.
 * @param now - The new text as HTML, with a sign for the caret.
 * @param switches - Switches that the editor has.
 * @returns What people hear.
 */
function hear(before: string, now: string, switches = SWITCHES): string {
  const versions = openChangedEditor(before, now)
  const { state } = versions.editor
  return describeChange(findTextChange(versions.before, state.doc)!, state, switches)
}

describe('describeChange', () => {
  it('reads the words that stand there now', () => {
    expect(hear('<p>Eins</p>', '<p>Eins Zwei|</p>')).toBe('Hier steht jetzt: Eins Zwei')
    expect(hear('<p>Eins Zwei</p>', '<p>Eins|</p>')).toBe('Hier steht jetzt: Eins')
  })

  it('says that a paragraph is empty now', () => {
    expect(hear('<p>Eins</p>', '<p>|</p>')).toBe('Dieser Absatz ist jetzt leer.')
  })

  it('says which switch is on or off again', () => {
    expect(hear('<p>Eins</p>', '<p><strong>Eins|</strong></p>')).toBe(
      '„Fett“ ist wieder eingeschaltet. Hier steht jetzt: Eins',
    )
    expect(hear('<h2>Eins</h2>', '<p>Eins|</p>')).toBe(
      '„Überschrift“ ist wieder ausgeschaltet. Hier steht jetzt: Eins',
    )
  })

  it('names the switch that is on now, if another one is off instead', () => {
    expect(hear('<ul><li>Eins</li></ul>', '<ol><li>Eins|</li></ol>')).toContain(
      '„Nummerierung“ ist wieder eingeschaltet.',
    )
  })

  it('names no switch that the editor does not have', () => {
    const english = '<p><span lang="en">One|</span></p>'
    expect(hear('<p>One</p>', english)).toBe('Hier steht jetzt: One')
    expect(hear('<p>One</p>', english, [...SWITCHES, 'english'])).toContain('„Englisch“ ist wieder')
  })

  it('says what a link does now', () => {
    const link = '<p><a href="https://w3.org/">W3C|</a></p>'
    expect(hear('<p>W3C</p>', link)).toBe('Der Link ist wieder da. Hier steht jetzt: W3C')
    expect(hear(link.replace('|', ''), '<p>W3C|</p>')).toBe(
      'Der Link ist wieder weg. Hier steht jetzt: W3C',
    )
    expect(hear('<p><a href="/alt">W3C</a></p>', link)).toBe(
      'Der Link führt wieder zu https://w3.org/. Hier steht jetzt: W3C',
    )
  })

  it('says no more than the words if there are others now', () => {
    expect(hear('<p>Eins</p>', '<p><strong>Zwei|</strong></p>')).toBe('Hier steht jetzt: Zwei')
  })

  it('reads twelve words at most, from the beginning of the paragraph', () => {
    const words = 'eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn'
    expect(hear('<p></p>', `<p>${words}|</p>`)).toBe(
      'Hier steht jetzt: eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf',
    )
  })

  it('reads the words around the change if it lies further back in a long paragraph', () => {
    const start = 'eins zwei drei vier fünf sechs sieben acht neun zehn elf'
    expect(hear(`<p>${start} Ende</p>`, `<p>${start} zwölf Ende|</p>`)).toBe(
      'Hier steht jetzt: neun zehn elf zwölf Ende',
    )
  })

  it('reads lines of the same paragraph as separate words', () => {
    expect(hear('<p>Eins</p>', '<p>Eins<br>Zwei|</p>')).toBe('Hier steht jetzt: Eins Zwei')
  })
})
