/**
 * Checks the box of a selection list that scrolls: how high it is, and which rows it shows.
 *
 * @module
 */
import type { VueWrapper } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick, ref } from 'vue'
import { mountExample } from '../../__tests__/examples.ts'
import { openServerPage } from '../../__tests__/server-pages.ts'
import type { DbfSelectionOption } from '../option.ts'
import {
  changeRows,
  changeWindow,
  drawBoxes,
  drawing,
  findBox,
  listWatchedRows,
} from './drawn-box.ts'
import { findControl, search } from './shown-list.ts'

/**
 * Height of a box that shows five rows and a half.
 */
const USUAL_HEIGHT = '291px'

/**
 * Creates options.
 *
 * @param number - How many there are.
 * @param name - What they are called.
 * @returns Options such as „Kriterium 1“.
 */
function createOptions(number: number, name = 'Kriterium'): DbfSelectionOption[] {
  return Array.from({ length: number }, (_, index) => ({
    value: `${name}-${index + 1}`,
    label: `${name} ${index + 1}`,
  }))
}

/**
 * Writes the template of a list with a box.
 *
 * @param attributes - Further attributes of the list, as an app writes them.
 * @returns The template.
 */
function writeBox(attributes = ''): string {
  return `<DbfSelectionList
    legend="Was prüfst du?"
    :nouns="{ one: 'Kriterium', many: 'Kriterien' }"
    :options="criteria"
    scrolls
    ${attributes} />`
}

/**
 * Shows a list with a box.
 *
 * @param attributes - Further attributes of the list.
 * @param state - Further state of the app.
 * @returns The list on the page.
 */
function mountBox(attributes?: string, state?: Record<string, unknown>): VueWrapper {
  return mountExample(writeBox(attributes), { criteria: createOptions(12), ...state })
}

/**
 * Reads the height that the box has.
 *
 * @returns Value of the custom property from which the CSS takes it.
 */
function readHeight(): string {
  return findBox().style.getPropertyValue('--dbf-selection-list-height')
}

/**
 * Lets someone scroll the box.
 *
 * @param top - How far, in pixels.
 */
async function scrollBox(top: number): Promise<void> {
  findBox().scrollTop = top
  await nextTick()
}

/**
 * Lets someone press a key or the pointer in the box.
 *
 * @param type - Name of the event.
 */
function press(type: 'keydown' | 'pointerdown'): void {
  findBox().firstElementChild!.dispatchEvent(new Event(type, { bubbles: true }))
}

beforeEach(drawBoxes)

describe('the height of a box', () => {
  it('ends in the middle of the last row that has room, so that people see that others follow', () => {
    mountBox()
    expect(readHeight()).toBe(USUAL_HEIGHT)
  })

  it('counts from the first line of a name', () => {
    drawing.rowHeights = { 'Kriterium 2': 72 }
    mountBox()
    expect(readHeight()).toBe('267px')
  })

  it('has room for a line of which rounding takes less than a pixel', () => {
    drawing.limit = '290.4px'
    mountBox()
    expect(readHeight()).toBe(USUAL_HEIGHT)
  })

  it('shows the last row as a whole', () => {
    mountBox('', { criteria: createOptions(6) })
    expect(readHeight()).toBe('none')
  })

  it('shows the last row as a whole that a search leaves', async () => {
    mountBox('', { criteria: [...createOptions(6), ...createOptions(6, 'Ziel')] })
    expect(readHeight()).toBe(USUAL_HEIGHT)
    await search('Kriterium')
    expect(readHeight()).toBe('none')
  })

  it('shows the whole list where not even three whole rows have room, also during a search', async () => {
    drawing.limit = '135px'
    mountBox()
    expect(readHeight()).toBe('none')
    await search('Kriterium')
    expect(readHeight()).toBe('none')
  })

  it('stays a box while people search for long names', async () => {
    const [short, long] = [createOptions(6), createOptions(6, 'Lang')]
    drawing.rowHeights = Object.fromEntries(long.map(({ label }) => [label, 100]))
    mountBox('', { criteria: [...short, ...long] })
    await search('lang')
    expect(readHeight()).toBe('247px')
  })

  it('is left to the CSS in a window without a box', () => {
    drawing.limit = 'none'
    mountBox()
    expect(readHeight()).toBe('')
  })

  it('follows the rows that a search leaves, before the browser draws them', async () => {
    mountBox()
    await search('Kriterium 1')
    expect(readHeight()).toBe('none')
    await search('')
    expect(readHeight()).toBe(USUAL_HEIGHT)
  })

  it('changes with the window and with the rows', async () => {
    mountBox()
    await changeWindow('239px')
    expect(readHeight()).toBe('239px')
    drawing.rowHeights = { 'Kriterium 1': 48 }
    await changeRows()
    expect(readHeight()).toBe('191px')
    await changeWindow('300px')
    expect(readHeight()).toBe('295px')
  })

  it('leaves the box where people have scrolled it, although it is higher while it measures', async () => {
    drawing.limit = '320px'
    mountBox()
    await scrollBox(1000)
    const end = findBox().scrollTop
    await changeRows()
    expect(findBox().scrollTop).toBe(end)
  })

  it('watches other rows as well as soon as they come', async () => {
    const criteria = ref(createOptions(2))
    mountBox('', { criteria })
    criteria.value = createOptions(7)
    await nextTick()
    expect(listWatchedRows()).toEqual([...findBox().children])
  })

  it('watches nothing any more when it has left the page', async () => {
    mountBox().unmount()
    expect(listWatchedRows()).toEqual([])
    await expect(changeWindow('187px')).resolves.toBeUndefined()
  })
})

describe('the row that people need in a box', () => {
  it('is the chosen radio button when the page opens, with a row before it', () => {
    mountBox('model-value="Kriterium-9" single')
    expect(findBox().scrollTop).toBe(312)
  })

  it.each([
    ['one that is in view anyway', 'Kriterium-3', 0],
    ['the first one', 'Kriterium-1', 0],
    ['the last one', 'Kriterium-12', 342],
  ])('is the chosen radio button wherever it stands: %s', (_place, chosen, top) => {
    mountBox(`model-value="${chosen}" single`)
    expect(findBox().scrollTop).toBe(top)
  })

  it('is none of the checkboxes, because their names stand below the box', () => {
    mountBox(':model-value="[\'Kriterium-9\']"')
    expect(findBox().scrollTop).toBe(0)
  })

  it('is the one that gets the focus from the keyboard, in the middle of the box', () => {
    mountBox()
    findControl('Kriterium 9').focus()
    expect(findBox().scrollTop).toBe(301)
  })

  it('is also the one to which an arrow key leads where the browser does not call that visible', () => {
    mountBox('single')
    const input = findControl('Kriterium 9')
    vi.spyOn(input, 'matches').mockReturnValue(false)
    press('keydown')
    input.focus()
    expect(findBox().scrollTop).toBe(301)
  })

  it('is not the one that gets the focus from a click, because it would move under the pointer', () => {
    mountBox()
    const input = findControl('Kriterium 9')
    vi.spyOn(input, 'matches').mockReturnValue(false)
    press('keydown')
    press('pointerdown')
    input.focus()
    expect(findBox().scrollTop).toBe(0)
  })

  it('is not the one that has the focus again when people come back from another window', async () => {
    mountBox()
    const input = findControl('Kriterium 9')
    input.focus()
    await scrollBox(0)
    input.dispatchEvent(new FocusEvent('focusout', { bubbles: true }))
    input.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
    expect(findBox().scrollTop).toBe(0)
  })

  it('stays in view when the window or the rows change', async () => {
    mountBox('model-value="Kriterium-9" single')
    await changeWindow('239px')
    expect(findBox().scrollTop).toBe(364)
    drawing.rowHeights = { 'Kriterium 8': 72 }
    await changeRows()
    expect(findBox().scrollTop).toBe(340)
  })

  it('stays in view when the browser itself scrolls the box, because its rows have changed', async () => {
    mountBox('model-value="Kriterium-9" single')
    drawing.rowHeights = { 'Kriterium 1': 72 }
    await scrollBox(100)
    await changeRows()
    expect(findBox().scrollTop).toBe(364)
  })

  it('need not stay in view when people have scrolled the box', async () => {
    mountBox('model-value="Kriterium-9" single')
    await scrollBox(100)
    await changeWindow('187px')
    expect(findBox().scrollTop).toBe(100)
  })

  it('need not stay in view when people have clicked a row, but with the space bar it does', async () => {
    mountBox('v-model="chosen" single', { chosen: ref('Kriterium-9') })
    press('keydown')
    findControl('Kriterium 10').click()
    await changeWindow('187px')
    expect(findBox().scrollTop).toBe(416)
    press('pointerdown')
    findControl('Kriterium 9').click()
    await changeWindow(USUAL_HEIGHT)
    expect(findBox().scrollTop).toBe(342)
  })

  it('need not stay in view when people search: then the box begins at its top', async () => {
    mountBox('model-value="Kriterium-9" single')
    await search('Kriterium')
    expect(findBox().scrollTop).toBe(0)
    await search('')
    await changeWindow('187px')
    expect(findBox().scrollTop).toBe(0)
  })

  it('is in view again when a button has cleared the form', async () => {
    mountExample(`<form @reset.prevent>${writeBox('model-value="Kriterium-9" single')}</form>`, {
      criteria: createOptions(12),
    })
    await search('Kriterium')
    document.querySelector('form')!.reset()
    await vi.waitFor(() => expect(findBox().scrollTop).toBe(312))
    await changeWindow('187px')
    expect(findBox().scrollTop).toBe(364)
  })

  it('need not come into view if people have used the box before the scripts arrived', async () => {
    const { start } = await openServerPage(writeBox('model-value="Kriterium-9" single'), {
      criteria: createOptions(12),
    })
    await scrollBox(50)
    start()
    await changeRows()
    expect(findBox().scrollTop).toBe(50)
  })
})
