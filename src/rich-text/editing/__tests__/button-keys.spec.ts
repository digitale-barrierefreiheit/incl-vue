/**
 * Checks which keys press the buttons of the editor while people write.
 *
 * @module
 */
import type { Editor } from '@tiptap/core'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createButtonKeys } from '../button-keys.ts'
import { openEditor, pressKey } from './editors.ts'

/**
 * What presses a button.
 */
type Press = ReturnType<typeof vi.fn<(name: string) => void>>

/**
 * Text in which people press keys.
 */
interface Writing {
  /** The editor. */
  editor: Editor
  /** What presses the buttons. */
  press: Press
}

/**
 * Opens a text in which keys press buttons.
 *
 * @returns The editor, and what presses its buttons.
 */
function write(): Writing {
  const press: Press = vi.fn<(name: string) => void>()
  return { editor: openEditor('<p>|Eins|</p>', [createButtonKeys(press)]), press }
}

/**
 * Control key.
 */
const CTRL = { ctrlKey: true }

/**
 * Control and Shift key.
 */
const CTRL_SHIFT = { ctrlKey: true, shiftKey: true }

afterEach(() => {
  vi.unstubAllGlobals()
  vi.resetModules()
})

describe('createButtonKeys', () => {
  it.each([
    ['undo', 'z', 90, CTRL],
    ['undo', 'я', 90, CTRL],
    ['redo', 'y', 89, CTRL],
    ['redo', 'Z', 90, CTRL_SHIFT],
    ['heading', '"', 50, { shiftKey: true, altKey: true }],
    ['bold', 'b', 66, CTRL],
    ['bold', 'B', 66, CTRL],
    ['link', 'k', 75, CTRL],
    ['list', '(', 56, CTRL_SHIFT],
    ['numbers', '/', 55, CTRL_SHIFT],
  ])('presses „%s“ with the key %s', (name, key, keyCode, modifiers) => {
    const { editor, press } = write()
    expect(pressKey(editor, key, { ...modifiers, keyCode }).defaultPrevented).toBe(true)
    expect(press).toHaveBeenCalledExactlyOnceWith(name)
    expect(editor.getHTML()).toBe('<p>Eins</p>')
  })

  it('goes on taking back while people hold the keys, but switches nothing on and off', () => {
    const { editor, press } = write()
    pressKey(editor, 'z', { ...CTRL, keyCode: 90, repeat: true })
    expect(press).toHaveBeenCalledExactlyOnceWith('undo')
    expect(pressKey(editor, 'b', { ...CTRL, keyCode: 66, repeat: true }).defaultPrevented).toBe(
      true,
    )
    expect(press).toHaveBeenCalledOnce()
  })

  it('leaves all other keys alone', () => {
    const { editor, press } = write()
    for (const key of ['b', 'z', 'Escape', 'Tab']) {
      expect(pressKey(editor, key).defaultPrevented).toBe(false)
    }
    expect(press).not.toHaveBeenCalled()
  })

  it.each([
    ['historyUndo', 'undo'],
    ['historyRedo', 'redo'],
  ])('presses a button for %s from the menu of the browser or a gesture', (inputType, name) => {
    const { editor, press } = write()
    const input = new InputEvent('beforeinput', { inputType, bubbles: true, cancelable: true })
    editor.view.dom.dispatchEvent(input)
    expect(press).toHaveBeenCalledExactlyOnceWith(name)
    expect(input.defaultPrevented).toBe(true)
  })

  it('leaves what people write to the browser', () => {
    const { editor, press } = write()
    const input = new InputEvent('beforeinput', { inputType: 'insertText', cancelable: true })
    editor.view.dom.dispatchEvent(input)
    expect(input.defaultPrevented).toBe(false)
    expect(press).not.toHaveBeenCalled()
  })

  it('has another key for headings on a Mac, where Option writes signs', async () => {
    vi.stubGlobal('navigator', { platform: 'MacIntel', userAgent: '', maxTouchPoints: 0 })
    vi.resetModules()
    const mac = await import('../button-keys.ts')
    const editors = await import('./editors.ts')
    const press: Press = vi.fn<(name: string) => void>()
    const editor = editors.openEditor('<p>|Eins|</p>', [mac.createButtonKeys(press)])
    pressKey(editor, '"', { shiftKey: true, altKey: true, keyCode: 50 })
    expect(press).not.toHaveBeenCalled()
    pressKey(editor, '™', { metaKey: true, altKey: true, keyCode: 50 })
    expect(press).toHaveBeenCalledExactlyOnceWith('heading')
  })
})
