/**
 * Checks which keys press a title while people hold them.
 *
 * @module
 */
import { beforeEach, describe, expect, it } from 'vitest'
import { ignoreHeldEnter } from '../held-key.ts'

describe('ignoreHeldEnter', () => {
  /**
   * Title on which people press a key.
   */
  let title: HTMLElement

  /**
   * Presses a key on the title.
   *
   * @param key - The key and whether people hold it.
   * @returns Whether the browser answers the key.
   */
  function press(key: KeyboardEventInit): boolean {
    return title.dispatchEvent(new KeyboardEvent('keydown', { cancelable: true, ...key }))
  }

  beforeEach(() => {
    title = document.createElement('summary')
    title.addEventListener('keydown', ignoreHeldEnter)
  })

  it('lets the first press through and no repeated one', () => {
    expect(press({ key: 'Enter' })).toBe(true)
    expect(press({ key: 'Enter', repeat: true })).toBe(false)
  })

  it('leaves every other key to the browser, such as one that scrolls the page', () => {
    expect(press({ key: 'ArrowDown', repeat: true })).toBe(true)
  })
})
