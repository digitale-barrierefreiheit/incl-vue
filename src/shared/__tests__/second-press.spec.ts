/**
 * Checks that a second press triggers nothing after something else has come under the pointer or got the focus.
 *
 * @module
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createPressCheck, ignoreSecondPress } from '../second-press.ts'

describe('ignoreSecondPress', () => {
  /**
   * What has come under the pointer and got the focus.
   */
  let control: HTMLElement

  /**
   * Kinds of the events that have reached the control.
   */
  let received: string[]

  /**
   * Puts a control on the page.
   *
   * @param name - Name of its element.
   */
  function show(name: string): void {
    control = document.body.appendChild(document.createElement(name))
    for (const type of ['mousedown', 'click', 'keydown'])
      control.addEventListener(type, () => received.push(type))
  }

  /**
   * Clicks on the control.
   *
   * @param detail - How often the pointer has clicked, or 0 for a key.
   * @returns Whether the browser answers the click.
   */
  function click(detail: number): boolean {
    const options = { bubbles: true, cancelable: true, detail }
    control.dispatchEvent(new MouseEvent('mousedown', options))
    return control.dispatchEvent(new MouseEvent('click', options))
  }

  /**
   * Presses or releases a key on the control.
   *
   * @param type - Kind of the event.
   * @param key - The key and whether people hold it.
   * @returns Whether the browser answers the key.
   */
  function press(type: 'keydown' | 'keyup', key: KeyboardEventInit): boolean {
    return control.dispatchEvent(
      new KeyboardEvent(type, { bubbles: true, cancelable: true, key: 'Enter', ...key }),
    )
  }

  beforeEach(() => {
    vi.useFakeTimers()
    received = []
    show('button')
  })

  afterEach(() => {
    vi.runAllTimers()
    press('keyup', {})
    document.body.replaceChildren()
  })

  it('lets the second click of a double click trigger nothing', () => {
    ignoreSecondPress()
    vi.advanceTimersByTime(499)
    expect(click(2)).toBe(false)
    expect(received).toEqual([])
  })

  it('lets every click count half a second later', () => {
    ignoreSecondPress()
    vi.advanceTimersByTime(500)
    expect(click(1)).toBe(true)
    expect(received).toEqual(['mousedown', 'click'])
  })

  it('waits longer where something needs its time to appear', () => {
    ignoreSecondPress(1000)
    vi.advanceTimersByTime(999)
    expect(click(1)).toBe(false)
  })

  it('lets clicks count again as soon as something else has happened', () => {
    const countClicks = ignoreSecondPress()
    countClicks()
    expect(click(2)).toBe(true)
    expect(press('keydown', { repeat: true })).toBe(false)
  })

  it('lets every click with a key count', () => {
    ignoreSecondPress()
    expect(click(0)).toBe(true)
  })

  it('lets the Enter key open a link in Firefox, too, which counts that as one click', () => {
    ignoreSecondPress()
    const options = { bubbles: true, cancelable: true, detail: 1 }
    const press = new PointerEvent('click', { ...options, pointerType: '' })
    expect(control.dispatchEvent(press)).toBe(true)
    const secondClick = new PointerEvent('click', { ...options, pointerType: 'mouse' })
    expect(control.dispatchEvent(secondClick)).toBe(false)
  })

  it('lets a held Enter key trigger nothing until people release it', () => {
    ignoreSecondPress()
    vi.advanceTimersByTime(2000)
    expect(press('keydown', { repeat: true })).toBe(false)
    press('keyup', { key: 'Shift' })
    expect(press('keydown', { repeat: true })).toBe(false)
    expect(received).toEqual([])
    press('keyup', {})
    expect(press('keydown', { repeat: true })).toBe(true)
  })

  it('lets the next press of the Enter key count', () => {
    ignoreSecondPress()
    expect(press('keydown', {})).toBe(true)
    expect(press('keydown', { repeat: true })).toBe(true)
  })

  it('leaves other keys alone that people hold', () => {
    ignoreSecondPress()
    expect(press('keydown', { key: 'ArrowDown', repeat: true })).toBe(true)
  })

  it('lets people write one line after the other in a text', () => {
    show('textarea')
    ignoreSecondPress()
    expect(press('keydown', { repeat: true })).toBe(true)
  })
})

describe('createPressCheck', () => {
  it('counts a press again half a second after the last one that has counted', () => {
    vi.useFakeTimers()
    const counts = createPressCheck()
    const answers = [0, 300, 199, 1, 500].map((pause) => {
      vi.advanceTimersByTime(pause)
      return counts(new MouseEvent('click'))
    })
    expect(answers).toEqual([true, false, false, true, true])
  })

  it('looks at no other button', () => {
    const press = new MouseEvent('click')
    expect([createPressCheck(), createPressCheck()].map((counts) => counts(press))).toEqual([
      true,
      true,
    ])
  })
})
