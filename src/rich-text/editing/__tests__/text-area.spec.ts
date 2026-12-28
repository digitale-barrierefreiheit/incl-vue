/**
 * Checks how the text area of a form follows the editor, and what the editor learns from the browser.
 *
 * @module
 */
import type { Editor } from '@tiptap/core'
import { beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest'
import type { KeptText } from '../kept-text.ts'
import { readStoredText } from '../stored-text.ts'
import { fillTextArea } from '../text-area.ts'
import { openEditor } from './editors.ts'

/**
 * Form with a text area and an editor in its place.
 */
interface FilledForm {
  /** The form. */
  form: HTMLFormElement
  /** Its text area. */
  area: HTMLTextAreaElement
  /** The editor. */
  editor: Editor
  /** What the form sends. */
  kept: KeptText
  /** Hears of every change of the text area, as an app does that saves drafts. */
  hear: ReturnType<typeof vi.fn<(value: string) => void>>
  /** Ends everything, as when the editor leaves the page. */
  leave: () => void
}

/**
 * Fills a form with a stored text.
 *
 * @param value - The text.
 * @returns The form.
 */
function fill(value: string): FilledForm {
  const form = document.body.appendChild(document.createElement('form'))
  const area = form.appendChild(document.createElement('textarea'))
  area.defaultValue = value
  const hear = vi.fn<(value: string) => void>()
  form.addEventListener('input', () => hear(area.value))
  const end = new AbortController()
  onTestFinished(() => {
    end.abort()
    form.remove()
  })
  const editor = openEditor(readStoredText(value))
  const kept = fillTextArea(editor, area, end.signal)
  return { form, area, editor, kept, hear, leave: () => end.abort() }
}

beforeEach(() => {
  vi.useFakeTimers()
})

describe('fillTextArea', () => {
  it('writes every change into the text area, and lets it tell the form', () => {
    const { area, editor, hear } = fill('<p>Eins</p>')
    expect(hear).not.toHaveBeenCalled()
    editor.commands.insertContentAt(5, ' Zwei')
    expect(area.value).toBe('<p>Eins Zwei</p>')
    expect(hear).toHaveBeenCalledExactlyOnceWith('<p>Eins Zwei</p>')
  })

  it('tells nothing if people only move the caret', () => {
    const { editor, hear } = fill('<p>Eins</p>')
    editor.commands.setTextSelection(3)
    expect(hear).not.toHaveBeenCalled()
  })

  it('lets the text area tell the form what people had written before they came back to the page', () => {
    const { area, hear } = fill('<p>Eins</p>')
    area.value = '<p>Zwei</p>'
    window.dispatchEvent(new Event('pageshow'))
    expect(hear).toHaveBeenCalledExactlyOnceWith('<p>Zwei</p>')
  })

  it('lets the text area tell the form that it has its first text again', () => {
    const { form, editor, hear } = fill('<p>Eins</p>')
    editor.commands.clearContent()
    hear.mockClear()
    form.reset()
    vi.runAllTimers()
    expect(hear).toHaveBeenCalledExactlyOnceWith('<p>Eins</p>')
  })

  it.each(['<p>Eins</p>', 'Eins\r\nZwei'])('tells nothing if nothing is different: %j', (value) => {
    const { form, kept, hear } = fill(value)
    kept.replace(value)
    window.dispatchEvent(new Event('pageshow'))
    form.reset()
    vi.runAllTimers()
    expect(hear).not.toHaveBeenCalled()
  })

  it('keeps what the form sends', () => {
    const { editor, kept } = fill('Eins')
    expect(kept.read()).toBe('Eins')
    editor.commands.insertContentAt(5, ' Zwei')
    expect(kept.read()).toBe('<p>Eins Zwei</p>')
  })

  it('hears of nothing any more once the editor is gone, also right after a reset', () => {
    const { form, area, editor, hear, leave } = fill('<p>Eins</p>')
    form.reset()
    leave()
    editor.destroy()
    area.value = '<p>Zwei</p>'
    window.dispatchEvent(new Event('pageshow'))
    vi.runAllTimers()
    expect(hear).not.toHaveBeenCalled()
  })
})
