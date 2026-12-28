/**
 * Checks the keys that belong to the browser although people write in a text.
 *
 * @module
 */
import { describe, expect, it, vi } from 'vitest'
import { BrowserKeys } from '../browser-keys.ts'
import { openEditor, pressKey } from './editors.ts'

describe('BrowserKeys', () => {
  it('lets the Escape key close a popover', () => {
    expect(pressKey(openEditor('<p>|</p>', [BrowserKeys]), 'Escape').defaultPrevented).toBe(false)
  })

  it('shows the caret after people have come back with the Tab key', () => {
    const editor = openEditor('<p>Eins|</p>', [BrowserKeys])
    const show = vi.spyOn(editor.view, 'dispatch')
    editor.view.dom.dispatchEvent(new KeyboardEvent('keyup', { key: 'Tab', bubbles: true }))
    expect(show.mock.calls.map(([change]) => change.scrolledIntoView)).toEqual([true])
  })

  it('scrolls to nothing after other keys', () => {
    const editor = openEditor('<p>Eins|</p>', [BrowserKeys])
    const show = vi.spyOn(editor.view, 'dispatch')
    editor.view.dom.dispatchEvent(new KeyboardEvent('keyup', { key: 'a', bubbles: true }))
    expect(show).not.toHaveBeenCalled()
  })
})
