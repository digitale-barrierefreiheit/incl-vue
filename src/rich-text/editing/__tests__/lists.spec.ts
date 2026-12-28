/**
 * Checks lists: how paragraphs become entries, how a list becomes one of the other kind, and how it ends.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { changeList, isList, type ListName } from '../lists.ts'
import { openEditor } from './editors.ts'

/**
 * Turns what is marked into a list, or back into paragraphs.
 *
 * @param text - Text with signs for what is marked.
 * @param name - Kind of the list.
 * @param isOn - Whether it is such a list already.
 * @returns The text that comes out, without the paragraphs in the entries.
 */
function change(text: string, name: ListName, isOn = false): string {
  const editor = openEditor(text)
  changeList(name)(editor.chain(), isOn, editor).run()
  return editor.getHTML().replace(/(<li>)<p>|<\/p>(<\/li>)/g, '$1$2')
}

describe('isList', () => {
  it('knows both kinds of lists', () => {
    const { state } = openEditor('<ol><li>Eins|</li></ol>')
    expect(isList(state, 'orderedList')).toBe(true)
    expect(isList(state, 'bulletList')).toBe(false)
  })
})

describe('changeList', () => {
  it('makes an entry of a paragraph', () => {
    expect(change('<p>Eins|</p><p>Zwei</p>', 'bulletList')).toBe(
      '<ul><li>Eins</li></ul><p>Zwei</p>',
    )
  })

  it('makes an entry of every paragraph that is marked', () => {
    expect(change('<p>|Eins</p><p>Zwei</p><p>Drei|</p>', 'orderedList')).toBe(
      '<ol><li>Eins</li><li>Zwei</li><li>Drei</li></ol>',
    )
  })

  it('makes an entry of a heading', () => {
    expect(change('<h2>Eins|</h2>', 'bulletList')).toBe('<ul><li>Eins</li></ul>')
  })

  it('continues the list right above', () => {
    expect(change('<ul><li>Eins</li></ul><p>Zwei|</p>', 'bulletList')).toBe(
      '<ul><li>Eins</li><li>Zwei</li></ul>',
    )
  })

  it('turns a whole list into one of the other kind', () => {
    expect(change('<ul><li>Eins|</li><li>Zwei</li></ul>', 'orderedList')).toBe(
      '<ol><li>Eins</li><li>Zwei</li></ol>',
    )
  })

  it('makes paragraphs again of the entries that are marked', () => {
    expect(change('<ul><li>Eins</li><li>|Zwei</li><li>Drei|</li></ul>', 'bulletList', true)).toBe(
      '<ul><li>Eins</li></ul><p>Zwei</p><p>Drei</p>',
    )
  })

  it('leaves marked what is marked', () => {
    const editor = openEditor('<p>Vor</p><p>|Eins</p><p>Zwei|</p>')
    changeList('bulletList')(editor.chain(), false, editor).run()
    const { from, to } = editor.state.selection
    expect(editor.state.doc.textBetween(from, to, ' ')).toBe('Eins Zwei')
  })

  it('leaves „Fett“ on if people have just switched it on', () => {
    const editor = openEditor('<p>|</p>')
    editor.commands.toggleBold()
    changeList('bulletList')(editor.chain(), false, editor).run()
    editor.commands.insertContent('Eins')
    expect(editor.isActive('bold')).toBe(true)
  })
})
