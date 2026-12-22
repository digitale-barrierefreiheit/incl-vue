/**
 * Checks which keys switch a toggle button, a segment or a switch besides the space bar.
 *
 * @module
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { switchOnEnter } from '../enter-key.ts'

describe('switchOnEnter', () => {
  /**
   * Control on which people press a key.
   */
  let control: HTMLInputElement

  /**
   * Presses a key on the control.
   *
   * @param key - What is special about the key press.
   * @returns The event of the key press.
   */
  function press(key: KeyboardEventInit): KeyboardEvent {
    const event = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true, ...key })
    control.dispatchEvent(event)
    return event
  }

  beforeEach(() => {
    control = document.createElement('input')
    control.type = 'checkbox'
    control.addEventListener('keydown', switchOnEnter)
    document.body.append(control)
  })

  afterEach(() => {
    control.remove()
  })

  it('switches the control instead of sending the form', () => {
    expect(press({}).defaultPrevented).toBe(true)
    expect(control.checked).toBe(true)
  })

  it('switches once while the key is held down', () => {
    press({})
    expect(press({ repeat: true }).defaultPrevented).toBe(true)
    expect(control.checked).toBe(true)
  })

  it.each([{ key: ' ' }, { key: 'a' }, { ctrlKey: true }, { altKey: true }, { metaKey: true }])(
    'leaves %o to the browser',
    (key) => {
      expect(press(key).defaultPrevented).toBe(false)
      expect(control.checked).toBe(false)
    },
  )

  it('leaves a key alone that something else has answered', () => {
    const click = vi.spyOn(control, 'click')
    document.body.addEventListener('keydown', (event) => event.preventDefault(), {
      capture: true,
      once: true,
    })
    press({ bubbles: true })
    expect(click).not.toHaveBeenCalled()
  })
})
