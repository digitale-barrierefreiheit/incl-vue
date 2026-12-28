/**
 * Checks what the component of the editor gets from the part that is loaded later: a text in which people write, and
 * what its buttons need.
 *
 * @module
 */
import type { Editor, TiptapEditorHTMLElement } from '@tiptap/core'
import { describe, expect, it, onTestFinished, vi } from 'vitest'
import type { ButtonStates, TextSwitch } from '../../buttons.ts'
import { openRichText, type RichText } from '../rich-text.ts'

/**
 * Editor on a page.
 */
interface OpenPage {
  /** What the component gets. */
  richText: RichText
  /** Text area of the form. */
  area: HTMLTextAreaElement
  /** Element in which people write. */
  text: HTMLElement
  /** The toolbar. */
  bar: HTMLElement
  /** What screen readers read out. */
  say: ReturnType<typeof vi.fn<(sentence: string) => void>>
  /** Presses a button. */
  pressButton: ReturnType<typeof vi.fn<(name: string) => void>>
  /** What the buttons show at last. */
  readButtons: () => ButtonStates
  /** Switches that the toolbar has. */
  switches: TextSwitch[]
  /** Warns people of a loss. */
  warnOfLoss: ReturnType<typeof vi.fn<(losesSomething: boolean) => void>>
}

/**
 * Opens an editor on a page.
 *
 * @param value - Text as the app has stored it.
 * @param caret - Place of the caret if people have begun to write in the text area.
 * @returns The editor and what stands around it.
 */
function open(value: string, caret?: number): OpenPage {
  const form = document.body.appendChild(document.createElement('form'))
  form.innerHTML =
    '<label>Text</label><div class="rich-text-editor"><div class="toolbar"><button>Rückgängig</button></div><div class="rich-text-editor-text"></div><textarea></textarea></div>'
  const area = form.querySelector('textarea')!
  area.value = value
  const text = form.querySelector<HTMLElement>('.rich-text-editor-text')!
  const bar = form.querySelector<HTMLElement>('.toolbar')!
  const switches: TextSwitch[] = ['heading', 'bold', 'list', 'numbers']
  const say = vi.fn<(sentence: string) => void>()
  const pressButton = vi.fn<(name: string) => void>()
  let states: ButtonStates | undefined
  const warnOfLoss = vi.fn<(losesSomething: boolean) => void>()
  const richText = openRichText({
    label: form.querySelector('label')!,
    area,
    text,
    bar,
    caret,
    listSwitches: () => switches,
    pressButton,
    say,
    showButtons: (buttons) => (states = buttons),
    warnOfLoss,
  })
  onTestFinished(() => {
    richText.close()
    form.remove()
  })
  return {
    richText,
    area,
    text,
    bar,
    say,
    pressButton,
    readButtons: () => states!,
    switches,
    warnOfLoss,
  }
}

/**
 * Finds the editor of a text.
 *
 * @param text - Element in which people write.
 * @returns The editor.
 */
function findEditor(text: TiptapEditorHTMLElement): Editor {
  return text.editor!
}

/**
 * Marks something in a text, as people do with the pointer or with keys.
 *
 * @param text - Element in which they write.
 * @param from - Place where it begins.
 * @param to - Place where it ends.
 */
function mark(text: HTMLElement, from: number, to = from): void {
  findEditor(text).commands.setTextSelection({ from, to })
}

describe('openRichText', () => {
  it('lets people write in the element of the component', () => {
    const { text } = open('<h2>Eins</h2>')
    expect(text.isContentEditable || text.getAttribute('contenteditable')).toBe('true')
    expect(text.innerHTML).toBe('<h2>Eins</h2>')
    expect(document.querySelector('style[data-tiptap-style]')).toBeNull()
  })

  it('takes over a text of another editor, but leaves the stored one until people change it', () => {
    const stored = '<p>Eins</p><blockquote>Zwei</blockquote>'
    const { area, text } = open(stored)
    expect(text.innerHTML).toBe('<p>Eins</p><p>Zwei</p>')
    expect(area.value).toBe(stored)
  })

  it('warns of a text that would lose something, as long as it is the stored one', () => {
    const { richText, warnOfLoss } = open('<p>Eins</p><img src="bild.png">')
    expect(warnOfLoss).toHaveBeenLastCalledWith(true)
    richText.replace('<p>Eins</p>')
    expect(warnOfLoss).toHaveBeenLastCalledWith(false)
  })

  it('connects the text with its label and its toolbar', () => {
    const { bar, text } = open('<p>Eins</p>')
    document.querySelector('label')!.click()
    expect(document.activeElement).toBe(text)
    text.dispatchEvent(new KeyboardEvent('keydown', { key: 'F10', altKey: true, bubbles: true }))
    expect(document.activeElement).toBe(bar.querySelector('button'))
  })

  it('lets people who have begun to write go on at the same place', () => {
    const { text } = open('Eins\nZwei', 7)
    expect(document.activeElement).toBe(text)
    expect(getSelection()!.focusNode!.textContent).toBe('Zwei')
    expect(getSelection()!.focusOffset).toBe(2)
  })

  it('leaves the focus where it is if nobody has written yet', () => {
    open('Eins')
    expect(document.activeElement).toBe(document.body)
  })

  it('tells what the buttons show, at once and with every step', () => {
    const { text, readButtons } = open('<p>Eins</p><h2>Zwei</h2>')
    expect(readButtons()).toEqual({ on: [], gray: ['undo', 'redo'] })
    mark(text, 8)
    expect(readButtons()).toEqual({ on: ['heading', 'bold'], gray: ['undo', 'redo', 'bold'] })
  })

  it('tells it anew when the toolbar has other switches', () => {
    const { richText, text, readButtons, switches } = open('<h3>Eins</h3>')
    mark(text, 2)
    expect(readButtons().on).toEqual(['heading', 'bold'])
    switches.splice(1, 0, 'subheading')
    richText.showButtons()
    expect(readButtons().on).toEqual(['subheading', 'bold'])
  })

  it('does what a button stands for and writes it into the text area', () => {
    const { richText, area, text, say } = open('<p>Eins</p>')
    mark(text, 1, 5)
    richText.press('bold', false)
    expect(area.value).toBe('<p><strong>Eins</strong></p>')
    expect(say).not.toHaveBeenCalled()
  })

  it('says what people have taken back, and leads there', () => {
    const { richText, text, say } = open('<p>Eins</p><p>Zwei</p>')
    mark(text, 1, 5)
    richText.press('bold', false)
    mark(text, 9)
    richText.press('undo', false)
    expect(say).toHaveBeenCalledExactlyOnceWith(
      '„Fett“ ist wieder ausgeschaltet. Hier steht jetzt: Eins',
    )
    expect(findEditor(text).state.selection).toMatchObject({ from: 1, to: 5 })
  })

  it('says nothing if there is nothing to take back', () => {
    const { richText, say } = open('<p>Eins</p>')
    richText.press('undo', false)
    expect(say).not.toHaveBeenCalled()
  })

  it('holds the toolbar where it is if people take something back with a button', () => {
    const { richText, bar, text } = open('<p>Eins</p>')
    text.style.lineHeight = '30px'
    richText.press('heading', true)
    richText.press('undo', true)
    expect(bar.style.insetBlockStart).toBe('0px')
  })

  it('holds nothing if they do so with a key while they write', () => {
    const { richText, bar, text } = open('<p>Eins</p>')
    text.style.lineHeight = '30px'
    text.focus()
    richText.press('heading', false)
    richText.press('undo', false)
    expect(bar.style.insetBlockStart).toBe('')
  })

  it('takes over another text of the app, and shows what its buttons do now', () => {
    const { richText, text, area, readButtons } = open('<p>Eins</p>')
    richText.press('heading', false)
    richText.replace('<p>Zwei</p>')
    expect(text.innerHTML).toBe('<p>Zwei</p>')
    expect(readButtons().gray).toEqual(['undo', 'redo'])
    expect(area.value).toBe('<h2>Eins</h2>')
  })

  it('leaves the text alone if the app only repeats what it has heard', () => {
    const { richText, area, readButtons } = open('<p>Eins</p>')
    richText.press('heading', false)
    richText.replace(area.value)
    expect(readButtons().gray).toEqual(['redo', 'bold'])
  })

  it('changes links, and leads people back into the text', () => {
    const { richText, area, text } = open('<p>Eins</p>')
    mark(text, 1, 5)
    const place = richText.findLink()
    expect(place).toMatchObject({ address: '', words: 'Eins' })
    richText.putLink(place, { address: '/', words: 'Eins' })
    expect(area.value).toBe('<p><a href="/">Eins</a></p>')
    expect(document.activeElement).toBe(text)
    text.blur()
    richText.removeLink(richText.findLink())
    expect(area.value).toBe('<p>Eins</p>')
    expect(document.activeElement).toBe(text)
  })

  it('leads into the text, with its caret in view', () => {
    const { richText, text } = open('<p>Eins</p>')
    const change = vi.spyOn(findEditor(text).view, 'dispatch')
    richText.goToCaret()
    expect(document.activeElement).toBe(text)
    expect(change.mock.calls.some(([{ scrolledIntoView }]) => scrolledIntoView)).toBe(true)
  })

  it('puts the caret back where it was, but only if the text has the focus again', () => {
    const { richText, text } = open('<p>Eins</p>')
    mark(text, 3)
    getSelection()!.removeAllRanges()
    richText.restoreCaret()
    expect(getSelection()!.rangeCount).toBe(0)
    expect(document.activeElement).toBe(document.body)
    text.focus()
    getSelection()!.collapse(text, 0)
    richText.restoreCaret()
    expect(getSelection()!.focusNode!.textContent).toBe('Eins')
    expect(getSelection()!.focusOffset).toBe(2)
  })

  it('presses a button with a key', () => {
    const { text, pressButton } = open('<p>Eins</p>')
    text.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'k', keyCode: 75, ctrlKey: true, bubbles: true }),
    )
    expect(pressButton).toHaveBeenCalledExactlyOnceWith('link')
  })

  it('leaves nothing behind once it is closed', () => {
    const { richText, text } = open('<p>Eins</p>')
    richText.close()
    expect(text.innerHTML).toBe('')
    expect('editor' in text).toBe(false)
  })
})
