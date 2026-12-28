/**
 * Checks how much of the window the toolbar needs, and who learns about it.
 *
 * @module
 */
import type { Editor } from '@tiptap/core'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { keepBarRoom, measureBarRoom } from '../bar-room.ts'
import { drawBar, type DrawnBar } from './bars.ts'
import { openEditor } from './editors.ts'

/**
 * Toolbar with an editor below it.
 */
interface WatchedBar extends DrawnBar {
  /** The editor. */
  editor: Editor
  /** Ends the watch, as when the editor leaves the page. */
  leave: () => void
  /** Lets the toolbar get another height. */
  resize: (height: number) => void
}

/**
 * Watches a toolbar that stays at the upper edge of the window.
 *
 * @param style - Its style.
 * @param prepare - Changes the page before the watch begins.
 * @returns The toolbar and its editor.
 */
function watch(
  style = 'position: sticky; inset-block-start: 10px',
  prepare: (drawn: DrawnBar) => void = () => undefined,
): WatchedBar {
  let measure = (): void => undefined
  vi.stubGlobal(
    'ResizeObserver',
    vi.fn(function observer(hear: () => void) {
      measure = hear
      return { observe: hear, disconnect: () => (measure = () => undefined) }
    }),
  )
  const drawn = drawBar(50, style)
  prepare(drawn)
  const end = new AbortController()
  const editor = openEditor('<p>|</p>')
  keepBarRoom(editor, drawn.bar, end.signal)

  /**
   * Lets the toolbar get another height.
   *
   * @param height - The height in pixels.
   */
  function resize(height: number): void {
    Object.defineProperty(drawn.bar, 'offsetHeight', { value: height, configurable: true })
    measure()
  }
  return { ...drawn, editor, leave: () => end.abort(), resize }
}

/**
 * Reads what the CSS learns about the height of the toolbar.
 *
 * @param drawn - The toolbar with what stands around it.
 * @returns The height.
 */
function readHeight({ box }: DrawnBar): string {
  return box.style.getPropertyValue('--dbf-editor-bar')
}

/**
 * Reads what the browser keeps free when it scrolls to something.
 *
 * @returns The height.
 */
function readRoom(): string {
  return document.documentElement.style.scrollPaddingBlockStart
}

afterEach(() => {
  vi.unstubAllGlobals()
  document.documentElement.removeAttribute('style')
  document.body.removeAttribute('style')
})

describe('measureBarRoom', () => {
  it('counts the toolbar, its distance from the edge and a gap below it', () => {
    expect(measureBarRoom(drawBar(50, 'inset-block-start: 10px').bar)).toBe(68)
  })

  it('counts nothing if the toolbar scrolls away with the text', () => {
    expect(measureBarRoom(drawBar(50, 'inset-block-start: -900px').bar)).toBe(0)
    expect(measureBarRoom(drawBar(50).bar)).toBe(0)
  })
})

describe('keepBarRoom', () => {
  it('tells the CSS how high the toolbar is, also after that changes', () => {
    const drawn = watch()
    expect(readHeight(drawn)).toBe('50px')
    drawn.resize(100)
    expect(readHeight(drawn)).toBe('100px')
  })

  it('counts the toolbar as higher while people have zoomed in with two fingers', () => {
    const drawn = watch()
    Object.assign(window.visualViewport!, { scale: 2 })
    window.visualViewport!.dispatchEvent(new Event('resize'))
    Object.assign(window.visualViewport!, { scale: 1 })
    expect(readHeight(drawn)).toBe('100px')
  })

  it.each<[string, string, (drawn: DrawnBar) => void]>([
    ['only a part of the page scrolls', '9999px', ({ part }) => (part.style.overflowY = 'auto')],
    [
      'the body scrolls by itself',
      '9999px',
      () => {
        document.body.style.overflowY = 'auto'
        document.documentElement.style.overflowY = 'hidden'
      },
    ],
    ['the whole page scrolls', '50px', () => (document.body.style.overflowY = 'auto')],
    ['a part cuts off its edges', '50px', ({ part }) => (part.style.overflowY = 'clip')],
  ])('lets the toolbar scroll along where %s: %s', (_, height, prepare) => {
    expect(readHeight(watch(undefined, prepare))).toBe(height)
  })

  it('lets the browser keep the toolbar free, but only while people write', () => {
    const drawn = watch()
    expect(readRoom()).toBe('')
    drawn.editor.view.focus()
    expect(readRoom()).toBe('68px')
    drawn.resize(100)
    expect(readRoom()).toBe('118px')
    drawn.editor.view.dom.blur()
    expect(readRoom()).toBe('')
  })

  it('keeps nothing free where the toolbar scrolls away', () => {
    watch('inset-block-start: -900px').editor.view.focus()
    expect(readRoom()).toBe('')
  })

  it('leaves nothing behind once the editor is gone', () => {
    const drawn = watch()
    drawn.editor.view.focus()
    drawn.leave()
    expect(readRoom()).toBe('')
    drawn.resize(100)
    expect(readHeight(drawn)).toBe('50px')
  })

  it('leaves the room to another editor in which people write meanwhile', () => {
    const drawn = watch()
    document.documentElement.style.scrollPaddingBlockStart = '99px'
    drawn.leave()
    expect(readRoom()).toBe('99px')
  })
})
