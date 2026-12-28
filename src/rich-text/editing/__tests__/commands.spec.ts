/**
 * Checks what the buttons do with a text: whether they are on, whether they can do something, and what they change.
 *
 * @module
 */
import type { Editor } from '@tiptap/core'
import { describe, expect, it } from 'vitest'
import type { TextCommand, TextSwitch } from '../../buttons.ts'
import { canChange, changeText, listSwitchedOn } from '../commands.ts'
import { openEditor } from './editors.ts'

/**
 * Switches of an editor with all buttons.
 */
const ALL: TextSwitch[] = ['heading', 'subheading', 'bold', 'english', 'list', 'numbers']

/**
 * Switches of an editor that has only the usual buttons.
 */
const USUAL: TextSwitch[] = ['heading', 'bold', 'list', 'numbers']

/**
 * Tells which switches are on at the caret of a text.
 *
 * @param text - Text with signs for what is marked.
 * @param switches - Switches that the editor has.
 * @returns Those of them that are on.
 */
function read(text: string, switches = ALL): TextSwitch[] {
  return listSwitchedOn(openEditor(text).state, switches)
}

/**
 * Lets buttons change a text one after the other.
 *
 * @param text - Text with signs for what is marked.
 * @param commands - What the buttons do.
 * @returns The text that comes out.
 */
function change(text: string, ...commands: TextCommand[]): string {
  const editor = openEditor(text)
  for (const command of commands) changeText(command, editor, ALL)
  return editor.getHTML()
}

/**
 * Writes at the caret, as people do.
 *
 * @param editor - The editor.
 * @param words - What they write.
 */
function write(editor: Editor, words: string): void {
  editor.view.dispatch(editor.state.tr.insertText(words))
}

describe('listSwitchedOn', () => {
  it.each<[string, TextSwitch[]]>([
    ['<p>Eins|</p>', []],
    ['<p><strong>Eins|</strong></p>', ['bold']],
    ['<p><span lang="en">One|</span></p>', ['english']],
    ['<p><span lang="en-GB">One|</span></p>', ['english']],
    ['<p><span lang="fr">Un|</span></p>', []],
    ['<ul><li>Eins|</li></ul>', ['list']],
    ['<ol><li>Eins|</li></ol>', ['numbers']],
  ])('tells what is on at the caret in %s', (text, names) => {
    expect(read(text)).toEqual(names)
  })

  it('counts headings as bold, because they always are', () => {
    expect(read('<h2>Eins|</h2>')).toEqual(['heading', 'bold'])
    expect(read('<h3>Eins|</h3>')).toEqual(['subheading', 'bold'])
  })

  it('counts a subheading as a heading where no switch is there for it', () => {
    expect(read('<h3>Eins|</h3>', USUAL)).toEqual(['heading', 'bold'])
  })

  it('tells nothing of a switch that the editor does not have', () => {
    expect(read('<p><span lang="en">One|</span></p>', USUAL)).toEqual([])
  })
})

describe('canChange', () => {
  it('takes back only what people have changed, and brings back only what they have taken back', () => {
    const editor = openEditor('<p>Eins|</p>')
    expect(canChange('undo', editor)).toBe(false)
    write(editor, ' Zwei')
    expect(canChange('undo', editor)).toBe(true)
    expect(canChange('redo', editor)).toBe(false)
    changeText('undo', editor, USUAL)
    expect(canChange('undo', editor)).toBe(false)
    expect(canChange('redo', editor)).toBe(true)
  })

  it('makes nothing bold in a heading', () => {
    expect(canChange('bold', openEditor('<h2>Eins|</h2>'))).toBe(false)
    expect(canChange('bold', openEditor('<p>Eins|</p>'))).toBe(true)
  })

  it('makes a subheading only below a heading, but always takes it away', () => {
    expect(canChange('subheading', openEditor('<p>Eins|</p>'))).toBe(false)
    expect(canChange('subheading', openEditor('<h2>Eins</h2><p>Zwei|</p>'))).toBe(true)
    expect(canChange('subheading', openEditor('<h3>Eins|</h3>'))).toBe(true)
  })

  it('knows nothing against the other buttons', () => {
    const editor = openEditor('<h2>Eins|</h2>')
    const names: TextCommand[] = ['heading', 'english', 'list', 'numbers']
    expect(names.every((name) => canChange(name, editor))).toBe(true)
  })
})

describe('changeText', () => {
  it.each<[TextCommand, string, string]>([
    ['heading', '<p>Eins|</p>', '<h2>Eins</h2>'],
    ['heading', '<h2>Eins|</h2>', '<p>Eins</p>'],
    ['subheading', '<p>Eins|</p>', '<h3>Eins</h3>'],
    ['subheading', '<h2>Eins|</h2>', '<h3>Eins</h3>'],
    ['bold', '<p>|Eins| Zwei</p>', '<p><strong>Eins</strong> Zwei</p>'],
    ['bold', '<p><strong>|Eins|</strong></p>', '<p>Eins</p>'],
    ['english', '<p>|One| Zwei</p>', '<p><span lang="en">One</span> Zwei</p>'],
    ['english', '<p><span lang="en-GB">|One|</span></p>', '<p>One</p>'],
    ['english', '<p><span lang="fr">|One|</span></p>', '<p><span lang="en">One</span></p>'],
    ['list', '<p>Eins|</p>', '<ul><li><p>Eins</p></li></ul>'],
    ['list', '<ol><li>Eins|</li></ol>', '<ul><li><p>Eins</p></li></ul>'],
    ['numbers', '<p>Eins|</p>', '<ol><li><p>Eins</p></li></ol>'],
    ['numbers', '<ol><li>Eins|</li></ol>', '<p>Eins</p>'],
  ])('does what „%s“ stands for with %s', (command, text, changed) => {
    expect(change(text, command)).toBe(changed)
  })

  it('makes a paragraph of a subheading where no switch is there for it', () => {
    const editor = openEditor('<h3>Eins|</h3>')
    changeText('heading', editor, USUAL)
    expect(editor.getHTML()).toBe('<p>Eins</p>')
  })

  it('takes back what every button has changed one by one, also if people press them quickly', () => {
    const text = '<p>|Eins|</p>'
    expect(change(text, 'bold', 'english', 'undo')).toBe('<p><strong>Eins</strong></p>')
    expect(change(text, 'bold', 'english', 'undo', 'undo')).toBe('<p>Eins</p>')
    expect(change(text, 'bold', 'undo', 'redo')).toBe('<p><strong>Eins</strong></p>')
  })

  it('takes back nothing of what people have written right before or after', () => {
    const editor = openEditor('<p>Eins|</p>')
    write(editor, ' Zwei')
    changeText('heading', editor, USUAL)
    write(editor, ' Drei')
    changeText('undo', editor, USUAL)
    expect(editor.getHTML()).toBe('<h2>Eins Zwei</h2>')
    changeText('undo', editor, USUAL)
    expect(editor.getHTML()).toBe('<p>Eins Zwei</p>')
  })
})
