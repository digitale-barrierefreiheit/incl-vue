/**
 * Checks that a button of the actions and their message come into view as a whole.
 *
 * @module
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { showActionPart } from '../action-view.ts'

describe('showActionPart', () => {
  /**
   * Button of the actions.
   */
  let button: HTMLElement

  beforeEach(() => {
    button = document.createElement('button')
    vi.spyOn(button, 'scrollIntoView')
    vi.spyOn(window, 'scrollBy')
  })

  it.each([
    [
      'with room for its focus ring, if a piece is missing',
      760,
      [[{ top: 36, behavior: 'instant' }]],
    ],
    ['without any further scrolling, if it has that room', 720, []],
  ])('shows the button %s', (_result, bottom, scrolls) => {
    vi.spyOn(button, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, bottom - 44 + (window.innerHeight - 768) + 36, 200, 44),
    )
    showActionPart(button)
    expect(button.scrollIntoView).toHaveBeenCalledExactlyOnceWith({
      block: 'nearest',
      behavior: 'instant',
    })
    expect(vi.mocked(window.scrollBy).mock.calls).toEqual(scrolls)
  })
})
