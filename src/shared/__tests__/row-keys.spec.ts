/**
 * Checks which steps along a row the keys mean.
 *
 * @module
 */
import { afterEach, describe, expect, it } from 'vitest'
import { readRowStep, type RowStep } from '../row-keys.ts'

/**
 * Presses a key on a button in a row and reads the step that it means.
 *
 * @param key - Key, with the modifier keys that people hold.
 * @param direction - Direction of the text around the button.
 * @returns The step, or `undefined` for a key that belongs to the browser.
 */
function press(key: KeyboardEventInit, direction = 'ltr'): RowStep | undefined {
  document.body.innerHTML = `<div style="direction: ${direction}"><button>Name</button></div>`
  const button = document.querySelector('button')!
  let step: RowStep | undefined
  button.addEventListener('keydown', (event) => {
    step = readRowStep(event)
  })
  button.dispatchEvent(new KeyboardEvent('keydown', key))
  return step
}

describe('readRowStep', () => {
  afterEach(() => {
    document.body.replaceChildren()
  })

  it.each([
    ['ArrowRight', 'next'],
    ['ArrowLeft', 'previous'],
    ['Home', 'first'],
    ['End', 'last'],
    ['ArrowDown', undefined],
    [' ', undefined],
    ['a', undefined],
  ])('knows the step of the key %s', (key, step) => {
    expect(press({ key })).toBe(step)
  })

  it('follows the direction of the text', () => {
    expect(press({ key: 'ArrowLeft' }, 'rtl')).toBe('next')
    expect(press({ key: 'ArrowRight' }, 'rtl')).toBe('previous')
    expect(press({ key: 'Home' }, 'rtl')).toBe('first')
  })

  it.each(['ctrlKey', 'altKey', 'metaKey'])(
    'leaves keys with %s to the browser, which goes back or to the end of a page with them',
    (modifier) => {
      expect(press({ key: 'ArrowLeft', [modifier]: true })).toBeUndefined()
      expect(press({ key: 'End', [modifier]: true })).toBeUndefined()
    },
  )
})
