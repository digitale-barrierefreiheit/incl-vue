/**
 * Checks how the toolbar stays where it is in the window while people press „Rückgängig“ again and again.
 *
 * @module
 */
import { describe, expect, it, vi } from 'vitest'
import { createBarHold } from '../held-bar.ts'
import { drawBar } from './bars.ts'

/**
 * Toolbar that can be held.
 */
interface HoldableBar {
  /** The toolbar. */
  bar: HTMLElement
  /** Holds it. */
  hold: () => boolean
  /** Ends everything, as when the editor leaves the page. */
  leave: () => void
}

/**
 * Draws a toolbar somewhere in the window.
 *
 * @param top - Its distance from the edge of the window.
 * @param partTop - Distance of the part that scrolls, from which its own distance counts.
 * @returns The toolbar.
 */
function draw(top: number, partTop = 0): HoldableBar {
  const { bar, box } = drawBar(50)
  vi.spyOn(bar, 'getBoundingClientRect').mockImplementation(() => {
    const inset = parseFloat(bar.style.insetBlockStart)
    return new DOMRect(0, Number.isNaN(inset) ? top : partTop + inset, 600, 50)
  })
  const text = box.appendChild(document.createElement('div'))
  text.style.lineHeight = '30px'
  const end = new AbortController()
  return { bar, hold: createBarHold(bar, text, end.signal), leave: () => end.abort() }
}

describe('createBarHold', () => {
  it('holds the toolbar where it is', () => {
    const { bar, hold } = draw(120)
    expect(hold()).toBe(true)
    expect(bar.getBoundingClientRect().top).toBe(120)
  })

  it('holds it there also if only a part of the page scrolls', () => {
    const { bar, hold } = draw(120, 70)
    hold()
    expect(bar.getBoundingClientRect().top).toBe(120)
  })

  it('holds it at the edge if people see only a part of it', () => {
    const { bar, hold } = draw(-20)
    hold()
    expect(bar.getBoundingClientRect().top).toBe(0)
  })

  it('does not hold it where no line of the text has room below it', () => {
    const { bar, hold } = draw(innerHeight - 100)
    expect(hold()).toBe(false)
    expect(bar.style.insetBlockStart).toBe('')
  })

  it.each(['wheel', 'touchmove', 'keydown', 'focusin'])(
    'lets it go as soon as people go on somewhere else: %s',
    (type) => {
      const { bar, hold } = draw(120)
      hold()
      bar.querySelector('button')!.dispatchEvent(new Event(type, { bubbles: true }))
      expect(bar.style.insetBlockStart).toBe('120px')
      document.body.dispatchEvent(new Event(type, { bubbles: true }))
      expect(bar.style.insetBlockStart).toBe('')
    },
  )

  it('lets it go when the window changes', () => {
    const { bar, hold } = draw(120)
    hold()
    window.dispatchEvent(new Event('resize'))
    expect(bar.style.insetBlockStart).toBe('')
  })

  it('hears of nothing any more once the editor is gone', () => {
    const { bar, hold, leave } = draw(120)
    hold()
    leave()
    window.dispatchEvent(new Event('resize'))
    document.body.dispatchEvent(new Event('wheel', { bubbles: true }))
    expect(bar.style.insetBlockStart).toBe('120px')
  })
})
