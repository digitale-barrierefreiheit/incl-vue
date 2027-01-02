/**
 * Checks which symbol counts as the one that people attend to.
 *
 * @module
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createAttention, type Attention } from '../attention.ts'

describe('createAttention', () => {
  /**
   * What people attend to.
   */
  let attention: Attention

  /**
   * Symbol to which the pointer comes.
   */
  let print: HTMLElement

  /**
   * Symbol to which the focus comes.
   */
  let search: HTMLElement

  /**
   * Puts a button with only a symbol on the page.
   *
   * @param name - Name of the button.
   * @returns The button.
   */
  function showSymbol(name: string): HTMLElement {
    const button = document.body.appendChild(document.createElement('button'))
    button.innerHTML = `<span class="icon"></span><span class="visually-hidden">${name}</span>`
    return button
  }

  beforeEach(() => {
    attention = createAttention()
    print = showSymbol('Drucken')
    search = showSymbol('Suchen')
  })

  afterEach(() => document.body.replaceChildren())

  it('knows no symbol at first', () => {
    expect(attention.findSymbol()).toBeNull()
  })

  it('takes what was moved last', () => {
    attention.focusOn(search)
    attention.pointAt(print)
    expect(attention.findSymbol()).toBe(print)
    attention.focusOn(search)
    expect(attention.findSymbol()).toBe(search)
    expect(attention.isWithFocus()).toBe(true)
  })

  it('takes the symbol with the focus once the pointer has gone', () => {
    attention.focusOn(search)
    attention.pointAt(print)
    attention.pointAt(null)
    expect(attention.findSymbol()).toBe(search)
  })

  it('takes the symbol under the pointer once the focus has gone', () => {
    attention.pointAt(print)
    attention.focusOn(search)
    attention.loseFocus()
    expect(attention.findSymbol()).toBe(print)
  })

  it('tells whether the pointer has come to something else', () => {
    expect(attention.pointAt(null)).toBe(false)
    expect(attention.pointAt(print)).toBe(true)
    expect(attention.pointAt(print)).toBe(false)
  })

  it('lets a pointer count again that moves on its symbol after the focus has moved', () => {
    attention.pointAt(print)
    attention.focusOn(search)
    expect(attention.pointAt(print)).toBe(true)
    expect(attention.findSymbol()).toBe(print)
  })

  it('stays with the focus while the page moves under a pointer that rests', () => {
    attention.focusOn(search)
    expect(attention.pointAt(print, false)).toBe(false)
    expect(attention.findSymbol()).toBe(search)
    attention.loseFocus()
    expect(attention.findSymbol()).toBe(print)
  })

  it('leaves out what people have dismissed, until they come back to it', () => {
    attention.pointAt(print)
    attention.focusOn(search)
    attention.dismiss()
    expect(attention.findSymbol()).toBeNull()
    attention.focusOn(search)
    expect(attention.findSymbol()).toBe(search)
    attention.loseFocus()
    attention.pointAt(null)
    attention.pointAt(print)
    expect(attention.findSymbol()).toBe(print)
  })

  it('leaves out a symbol that is not on the page any more', () => {
    attention.focusOn(search)
    attention.pointAt(print)
    print.remove()
    expect(attention.findSymbol()).toBe(search)
    search.hidden = true
    expect(attention.findSymbol()).toBeNull()
  })

  it('knows whether the focus stands on a symbol', () => {
    expect(attention.isFocusOnSymbol()).toBe(false)
    attention.focusOn(search)
    expect(attention.isFocusOnSymbol()).toBe(true)
    search.append('Suchen')
    expect(attention.isFocusOnSymbol()).toBe(false)
  })

  it('leaves out a symbol that shows words now', () => {
    attention.focusOn(search)
    search.append('Suchen')
    expect(attention.findSymbol()).toBeNull()
  })
})
