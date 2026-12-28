/**
 * Checks how the caret comes into view while the focus is on a button.
 *
 * @module
 */
import { describe, expect, it, vi } from 'vitest'
import { bringCaretIntoView } from '../caret-view.ts'
import { drawBar } from './bars.ts'
import { openEditor } from './editors.ts'

/**
 * Brings a line with the caret into view below a toolbar that ends at 100 pixels. The text ends at 500 pixels.
 *
 * @param top - Upper edge of the line, which is 30 pixels high.
 * @returns How far the text scrolls.
 */
function scrollTo(top: number): number {
  const { bar } = drawBar(50)
  const { view } = openEditor('<p>|</p>')
  let distance = 0
  vi.spyOn(bar, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 50, 600, 50))
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 600, 500))
  vi.spyOn(view, 'coordsAtPos').mockImplementation(() => {
    const line = new DOMRect(0, top - distance, 0, 30)
    return { top: line.top, bottom: line.bottom, left: 0, right: 0 }
  })
  vi.spyOn(Element.prototype, 'scrollBy').mockImplementation((options) => {
    distance += (options as ScrollToOptions).top!
  })
  bringCaretIntoView(view, bar)
  return distance
}

describe('bringCaretIntoView', () => {
  it('scrolls nothing if people see the line', () => {
    expect(scrollTo(200)).toBe(0)
  })

  it('brings a line out from behind the toolbar', () => {
    expect(scrollTo(60)).toBe(-48)
  })

  it('brings up a line from below the end of the text', () => {
    expect(scrollTo(600)).toBe(138)
  })
})
