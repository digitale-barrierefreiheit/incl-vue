/**
 * Checks the ways between the text and its toolbar: Alt+F10, the Escape key, and a click on the label.
 *
 * @module
 */
import { beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest'
import { connectWays } from '../ways.ts'

/**
 * Leads into the text.
 */
const goToText = vi.fn<() => void>()

/**
 * Leads into the text without scrolling.
 */
const focusText = vi.fn<() => void>()

/**
 * Finds an element on the page.
 *
 * @param selector - Selector of the element.
 * @returns The element.
 */
function find(selector: string): HTMLElement {
  return document.querySelector<HTMLElement>(selector)!
}

/**
 * Presses a key.
 *
 * @param origin - Selector of the element with the focus.
 * @param key - Name of the key.
 * @param init - What else holds for the press.
 * @returns The event.
 */
function press(origin: string, key: string, init: KeyboardEventInit = {}): KeyboardEvent {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init })
  find(origin).dispatchEvent(event)
  return event
}

beforeEach(() => {
  goToText.mockClear()
  focusText.mockClear()
  const page = document.body.appendChild(document.createElement('main'))
  page.innerHTML = `
    <p id="label">Text <b>des Beitrags</b></p>
    <div id="bar"><a href="#text">Zum Text springen</a><button>Eins</button><input type="checkbox"><i popover></i></div>
    <div id="text" tabindex="0"><p>Zwei</p></div>
    <button id="other">Senden</button>`
  const end = new AbortController()
  connectWays({
    label: find('#label'),
    bar: find('#bar'),
    text: find('#text'),
    goToText,
    focusText,
    end: end.signal,
  })
  onTestFinished(() => {
    end.abort()
    page.remove()
  })
})

describe('connectWays', () => {
  it('leads from the text to the first button with Alt+F10', () => {
    const focus = vi.spyOn(find('#bar button'), 'focus')
    expect(press('#text p', 'F10', { altKey: true }).defaultPrevented).toBe(true)
    expect(focus).toHaveBeenCalledExactlyOnceWith({ focusVisible: true })
  })

  it('leads back into the text with Alt+F10 and with the Escape key', () => {
    expect(press('#bar input', 'F10', { altKey: true }).defaultPrevented).toBe(true)
    expect(goToText).toHaveBeenCalledTimes(1)
    expect(press('#bar input', 'Escape').defaultPrevented).toBe(true)
    expect(goToText).toHaveBeenCalledTimes(2)
  })

  it('leaves the Escape key to an open popover in the toolbar', () => {
    vi.spyOn(find('#bar'), 'querySelector').mockReturnValue(find('#bar i'))
    expect(press('#bar button', 'Escape').defaultPrevented).toBe(false)
    expect(goToText).not.toHaveBeenCalled()
  })

  it.each([
    ['#text p', 'Escape', {}],
    ['#text p', 'F10', {}],
    ['#other', 'F10', { altKey: true }],
    ['#other', 'Escape', {}],
  ])('leaves other keys alone: in %s, %s', (origin, key, init) => {
    expect(press(origin, key, init).defaultPrevented).toBe(false)
    expect(goToText).not.toHaveBeenCalled()
  })

  it('leaves a key alone that something else has answered', () => {
    find('#bar button').addEventListener('keydown', (event) => event.preventDefault())
    press('#bar button', 'Escape')
    expect(goToText).not.toHaveBeenCalled()
  })

  it('goes to and fro only once while people hold the keys', () => {
    expect(press('#bar button', 'F10', { altKey: true, repeat: true }).defaultPrevented).toBe(true)
    expect(goToText).not.toHaveBeenCalled()
  })

  it('leads into the text with a click on its label, without scrolling', () => {
    find('#label b').click()
    expect(focusText).toHaveBeenCalledOnce()
    find('#other').click()
    expect(focusText).toHaveBeenCalledOnce()
  })
})
