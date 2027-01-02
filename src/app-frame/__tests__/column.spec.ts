/**
 * Checks the column of an app that people shrink to symbols: what each press does, what the browser keeps, and that the
 * text beside the column stays in its place. Whether it does in a real window is for the end-to-end tests to tell.
 *
 * @module
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { beginColumn } from '../column.ts'

describe('beginColumn', () => {
  /**
   * Ends what the column answers to.
   */
  let end: () => void

  beforeEach(() => {
    vi.useFakeTimers()
    vi.spyOn(window, 'scrollBy').mockImplementation(() => undefined)
    document.body.innerHTML = `
      <button class="app-column-button"><span class="icon"></span></button>
      <a href="#beside">Link</a>
      <main class="app-content"><p>Davor</p><p>Erste Zeile</p></main>`
    end = beginColumn()
  })

  afterEach(() => {
    end()
    localStorage.clear()
    document.body.replaceChildren()
  })

  /**
   * Reads what the column shows.
   *
   * @returns Names, symbols, or nothing on a page without such a column.
   */
  function readLook(): string | undefined {
    return document.documentElement.dataset.dbfAppColumn
  }

  /**
   * Clicks on an element.
   *
   * @param selector - Selector of the element.
   * @param isByPointer - Whether people click with the pointer, and not with a key.
   * @returns Whether the click still does what the browser does with it.
   */
  function click(selector: string, isByPointer = true): boolean {
    return document
      .querySelector(selector)!
      .dispatchEvent(
        new MouseEvent('click', { bubbles: true, cancelable: true, detail: isByPointer ? 1 : 0 }),
      )
  }

  it('shows the names at first, and the browser keeps what people choose', () => {
    expect(readLook()).toBe('names')
    click('.icon')
    expect(readLook()).toBe('symbols')
    expect(localStorage.getItem('dbf-app-column')).toBe('symbols')
    vi.advanceTimersByTime(500)
    click('.icon')
    expect(readLook()).toBe('names')
    expect(localStorage.getItem('dbf-app-column')).toBe('names')
  })

  it('shows what people have chosen on another page, also after they have come back', () => {
    end()
    localStorage.setItem('dbf-app-column', 'symbols')
    end = beginColumn()
    expect(readLook()).toBe('symbols')
    localStorage.setItem('dbf-app-column', 'names')
    window.dispatchEvent(new Event('pageshow'))
    expect(readLook()).toBe('names')
  })

  it('keeps the choice on the open page where the browser keeps nothing', () => {
    const storage = vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('Nothing is kept here.', 'SecurityError')
    })
    click('button')
    window.dispatchEvent(new Event('pageshow'))
    storage.mockRestore()
    expect(readLook()).toBe('symbols')
  })

  it('counts a double click once, whatever lies under the pointer by then', () => {
    click('button')
    vi.advanceTimersByTime(499)
    expect(click('button')).toBe(false)
    expect(click('a')).toBe(false)
    expect(readLook()).toBe('symbols')
    vi.advanceTimersByTime(1)
    expect(click('a')).toBe(true)
  })

  it('counts a second press with a key on the button once, but lets people go on at once', () => {
    click('button', false)
    expect(click('button', false)).toBe(false)
    expect(readLook()).toBe('symbols')
    expect(click('a', false)).toBe(true)
  })

  it.each([
    ['button', true, false],
    ['button', false, true],
    ['a', true, true],
  ])('lets a held Enter key count once: on %s, repeated: %s', (selector, repeat, counts) => {
    const press = new KeyboardEvent('keydown', {
      key: 'Enter',
      repeat,
      bubbles: true,
      cancelable: true,
    })
    expect(document.querySelector(selector)!.dispatchEvent(press)).toBe(counts)
  })

  it('holds the first line of the text in its place while the text gets another width', () => {
    const [above, first] = document.querySelectorAll('p')
    vi.spyOn(above!, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, -20))
    vi.spyOn(first!, 'getBoundingClientRect').mockImplementation(
      () => new DOMRect(0, readLook() === 'symbols' ? 30.4 : 50),
    )
    click('button')
    expect(window.scrollBy).toHaveBeenCalledExactlyOnceWith({ top: -20, behavior: 'instant' })
  })

  it('works on a page without a text, too', () => {
    document.querySelector('main')!.replaceChildren()
    click('button')
    expect(readLook()).toBe('symbols')
  })

  it('does not begin twice, and ends completely', () => {
    beginColumn()()
    click('button')
    expect(readLook()).toBe('symbols')
    end()
    expect(readLook()).toBeUndefined()
    vi.advanceTimersByTime(500)
    click('button')
    expect(readLook()).toBeUndefined()
  })
})
