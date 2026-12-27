/**
 * Checks that a page does not get shorter while people see its end and take something back in a selection
 * list.
 *
 * @module
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import { mountExample } from '../../__tests__/examples.ts'
import { choose, describeLanguages, writeLanguages } from './shown-list.ts'

/**
 * Height of a list without names below it, in pixels.
 */
const LIST_HEIGHT = 400

/**
 * Height of a name in pixels.
 */
const NAME_HEIGHT = 30

/**
 * Finds the frame of the list.
 *
 * @returns The element around everything that belongs to the list.
 */
function findFrame(): HTMLElement {
  return document.querySelector('.selection-list')!
}

/**
 * Reads how much room stays free below the list.
 *
 * @returns Value of the custom property from which the CSS takes it.
 */
function readRoom(): string {
  return findFrame().style.getPropertyValue('--dbf-selection-list-room')
}

/**
 * Draws an element that scrolls, with more of its content below what people see.
 *
 * @param box - The page, or a part of it.
 * @param below - How much further the content goes on, in pixels.
 */
function drawContent(box: Element, below: number): void {
  const height = box === document.documentElement ? window.innerHeight : 300
  box.scrollTop = 200
  vi.spyOn(box, 'clientHeight', 'get').mockReturnValue(height)
  vi.spyOn(box, 'scrollHeight', 'get').mockReturnValue(200 + height + below)
}

describe('a selection list at the end of a page', () => {
  beforeEach(() => {
    mountExample(
      `<main>${writeLanguages('v-model="chosen" scrolls')}</main>`,
      describeLanguages({ chosen: ref(['de', 'hu']) }),
    )
    document.documentElement.scrollTop = 0
    const frame = findFrame()
    vi.spyOn(frame, 'getBoundingClientRect').mockImplementation(() => {
      const names = frame.querySelectorAll('.selection-list-chosen-names li').length
      return new DOMRect(0, 0, 300, LIST_HEIGHT + names * NAME_HEIGHT)
    })
  })

  it('leaves the room of a name that has gone, and needs it again for the next one', async () => {
    drawContent(document.documentElement, 0)
    await choose('Deutsch')
    expect(readRoom()).toBe(`${NAME_HEIGHT}px`)
    await choose('Ungarisch')
    expect(readRoom()).toBe(`${2 * NAME_HEIGHT}px`)
    await choose('Englisch')
    expect(readRoom()).toBe(`${NAME_HEIGHT}px`)
  })

  it('leaves only as much as people would see', async () => {
    drawContent(document.documentElement, 10)
    await choose('Deutsch')
    expect(readRoom()).toBe(`${NAME_HEIGHT - 10}px`)
  })

  it('leaves no part of a pixel more where the browser rounds the height of the page', async () => {
    drawContent(document.documentElement, -0.4)
    await choose('Deutsch')
    expect(readRoom()).toBe(`${NAME_HEIGHT}px`)
  })

  it('never gets shorter in between', async () => {
    drawContent(document.documentElement, 0)
    const rooms = vi.spyOn(findFrame().style, 'setProperty')
    await choose('Deutsch')
    expect(rooms.mock.calls.map(([, room]) => room)).toEqual([
      `${LIST_HEIGHT + 2 * NAME_HEIGHT}px`,
      `${NAME_HEIGHT}px`,
    ])
  })

  it('leaves no room if the page goes on', async () => {
    drawContent(document.documentElement, 500)
    await choose('Deutsch')
    expect(readRoom()).toBe('0px')
  })

  it('leaves no room if nobody has scrolled, because nothing can move then', async () => {
    await choose('Deutsch')
    expect(readRoom()).toBe('0px')
  })

  it('does the same in a part of the page that scrolls by itself', async () => {
    drawContent(document.querySelector('main')!, 10)
    await choose('Deutsch')
    expect(readRoom()).toBe(`${NAME_HEIGHT - 10}px`)
  })
})
