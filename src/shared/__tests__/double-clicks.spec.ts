/**
 * Checks that a double click opens or closes something above the page only once.
 *
 * @module
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ignoreDoubleClicks } from '../double-clicks.ts'

describe('ignoreDoubleClicks', () => {
  /**
   * What tells that the surface above the page has closed.
   */
  let closing: AbortController

  /**
   * Counts the clicks that reach the page.
   */
  const count = vi.fn()

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] })
    closing = new AbortController()
    count.mockClear()
    document.body.addEventListener('click', count)
  })

  afterEach(() => {
    closing.abort()
    document.body.removeEventListener('click', count)
  })

  /**
   * Clicks on the page.
   *
   * @param detail - How often the pointer has clicked, or 0 for a key.
   */
  function click(detail = 1): void {
    document.body.dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true, detail }),
    )
  }

  /**
   * Presses the Enter key on the page.
   *
   * @param repeat - Whether people have held it since the last press.
   * @returns Whether the press has an effect.
   */
  function pressEnter(repeat: boolean): boolean {
    return document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', repeat, bubbles: true, cancelable: true }),
    )
  }

  it.each([
    [undefined, 500],
    [1000, 1000],
  ])('counts no click with the pointer after the opening (%s: %i ms)', (openingTime, time) => {
    ignoreDoubleClicks(closing.signal, openingTime)
    vi.advanceTimersByTime(time - 1)
    click(2)
    expect(count).not.toHaveBeenCalled()
    click(0)
    expect(count).toHaveBeenCalledOnce()
    vi.advanceTimersByTime(1)
    click()
    expect(count).toHaveBeenCalledTimes(2)
  })

  it('counts no click for half a second after the click that has closed it', () => {
    ignoreDoubleClicks(closing.signal, 1000)
    vi.advanceTimersByTime(1000)
    click()
    closing.abort()
    vi.advanceTimersByTime(499)
    click(2)
    expect(count).toHaveBeenCalledOnce()
    vi.advanceTimersByTime(1)
    click()
    expect(count).toHaveBeenCalledTimes(2)
  })

  it('counts the first click after a key has closed it, also right after the opening', () => {
    ignoreDoubleClicks(closing.signal, 1000)
    closing.abort()
    click()
    expect(count).toHaveBeenCalledOnce()
  })

  it('counts the first click after a key has closed it, although one that came too early did not count', () => {
    ignoreDoubleClicks(closing.signal, 1000)
    click(2)
    closing.abort()
    click()
    expect(count).toHaveBeenCalledOnce()
  })

  it('counts the first click after the Enter key on a link has closed it, which Firefox counts as one click', () => {
    ignoreDoubleClicks(closing.signal, 0)
    const options = { bubbles: true, cancelable: true, detail: 1, pointerType: '' }
    document.body.dispatchEvent(new PointerEvent('click', options))
    closing.abort()
    click()
    expect(count).toHaveBeenCalledTimes(2)
  })

  it('lets an Enter key that has opened or closed it trigger nothing else until people press it anew', () => {
    ignoreDoubleClicks(closing.signal)
    expect(pressEnter(true)).toBe(false)
    expect(pressEnter(false)).toBe(true)
    closing.abort()
    expect(pressEnter(true)).toBe(false)
    expect(pressEnter(false)).toBe(true)
    expect(pressEnter(true)).toBe(true)
  })
})
