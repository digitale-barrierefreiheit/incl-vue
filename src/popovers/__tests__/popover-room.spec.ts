/**
 * Checks the room that a popover gets beside its button. Where its last line ends, only a browser can show.
 *
 * @module
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fitPopover, keepFitted } from '../popover-room.ts'

describe('a popover', () => {
  /**
   * Button before the popover.
   */
  let button: HTMLElement

  /**
   * The popover.
   */
  let popover: HTMLElement

  /**
   * What tells that the popover closes.
   */
  let closing: AbortController

  /**
   * Puts the button somewhere into a window of 600 pixels.
   *
   * @param top - Distance to the top of the window in pixels.
   * @param bottom - Distance of its lower edge to the top of the window in pixels.
   */
  function placeButton(top: number, bottom: number): void {
    vi.spyOn(button, 'getBoundingClientRect').mockReturnValue({ top, bottom } as DOMRect)
  }

  /**
   * Reads how much room the popover has.
   *
   * @returns The value for the style sheet.
   */
  function readRoom(): string {
    return popover.style.getPropertyValue('--dbf-popover-room')
  }

  beforeEach(() => {
    closing = new AbortController()
    document.body.innerHTML = '<button></button><div class="popover">Erklärung</div>'
    button = document.querySelector('button')!
    popover = document.querySelector<HTMLElement>('.popover')!
    vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(600)
  })

  afterEach(() => {
    closing.abort()
    document.body.replaceChildren()
  })

  it.each([
    ['below its button', 100, 150, '450px'],
    ['above its button', 400, 450, '400px'],
  ])('gets the room %s if there is more', (_, top, bottom, room) => {
    placeButton(top, bottom)
    fitPopover(popover)
    expect(readRoom()).toBe(room)
  })

  it('is no stop of the Tab key while all of it shows', () => {
    fitPopover(popover)
    expect(popover.hasAttribute('tabindex')).toBe(false)
    expect(popover.style.getPropertyValue('--dbf-popover-end')).toBe('')
  })

  it('is a stop of the Tab key while it scrolls, and stays where people have scrolled it', () => {
    vi.spyOn(popover, 'scrollHeight', 'get').mockReturnValue(900)
    vi.spyOn(popover, 'clientHeight', 'get').mockReturnValue(400)
    Range.prototype.getClientRects = () => [] as unknown as DOMRectList
    popover.scrollTop = 40
    fitPopover(popover)
    expect(popover.tabIndex).toBe(0)
    expect(popover.scrollTop).toBe(40)
    expect(popover.style.getPropertyValue('--dbf-popover-end')).not.toBe('')
  })

  it('gets new room while the page scrolls or the window changes, until it closes', () => {
    placeButton(100, 150)
    keepFitted(popover, closing.signal)
    placeButton(300, 350)
    document.dispatchEvent(new Event('scroll'))
    expect(readRoom()).toBe('300px')
    placeButton(500, 550)
    window.dispatchEvent(new Event('resize'))
    expect(readRoom()).toBe('500px')
    closing.abort()
    placeButton(100, 150)
    document.dispatchEvent(new Event('scroll'))
    expect(readRoom()).toBe('500px')
  })

  it('keeps its room while people scroll in it', () => {
    placeButton(100, 150)
    keepFitted(popover, closing.signal)
    placeButton(300, 350)
    popover.dispatchEvent(new Event('scroll'))
    expect(readRoom()).toBe('450px')
  })

  it('begins at its top when it opens again', () => {
    popover.tabIndex = 0
    keepFitted(popover, closing.signal)
    expect(popover.hasAttribute('tabindex')).toBe(false)
    popover.scrollTop = 40
    closing.abort()
    expect(popover.scrollTop).toBe(0)
  })
})
