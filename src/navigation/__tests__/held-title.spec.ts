/**
 * Checks that the title of a menu or a group stays in its place while people open and close it, also where
 * the column or the page ends.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import {
  findNavigation,
  FRAME,
  mountColumn,
  mountMenu,
  resizeWindow,
  ROW,
  scrollPage,
  useDrawnPage,
  view,
  waitForPicture,
  type Content,
} from './drawn-page.ts'
import { findGroup } from './groups.ts'

/**
 * Groups of a guide, each with ten pages. All of them are closed.
 */
const GROUPS: Content = {
  template: `
    <DbfNavigationGroup v-for="title in ['Eins', 'Zwei', 'Drei']" :key="title" :title>
      <DbfNavigationLink v-for="page in 10" :key="page" :to="'/' + title + '/' + page">
        {{ title }} {{ page }}
      </DbfNavigationLink>
    </DbfNavigationGroup>`,
}

/**
 * How far the column is scrolled when people see the title of its last group near its upper edge, in pixels:
 * eleven rows of the open first group and the title of the second one stand above it.
 */
const LAST_GROUP = 12 * ROW - 10

/**
 * Finds the title of a group.
 *
 * @param group - Words of the title.
 * @returns The title.
 */
function findTitle(group: string): HTMLElement {
  return findGroup(group).querySelector('summary')!
}

/**
 * Measures where something stands in the window.
 *
 * @param element - Element of the navigation.
 * @returns The distance to the top of the window in pixels.
 */
function measureTop(element: Element): number {
  return element.getBoundingClientRect().top
}

/**
 * Clicks on a title, as often as people do before they see the next picture.
 *
 * @param title - Title of a menu or a group.
 * @param count - Number of clicks.
 */
async function click(title: HTMLElement, count = 1): Promise<void> {
  for (let press = 0; press < count; press++) title.click()
  await waitForPicture()
}

/**
 * Scrolls the page so far that the footer pushes the column up.
 */
function scrollToEnd(): void {
  scrollPage(FRAME.header + view.text + FRAME.footer - view.window)
}

/**
 * Reads what the script has written into the style of the column to hold its height.
 *
 * @returns The largest height and the margin below the column.
 */
function readHeight(): string[] {
  const { style } = findNavigation()
  return [style.getPropertyValue('--dbf-list-height'), style.marginBlockEnd]
}

/**
 * Nothing that holds the height of the column.
 */
const OWN_HEIGHT = ['', '']

useDrawnPage()

describe('the title of a group beside the text', () => {
  it('stays in its place when its group closes at the end of the column', async () => {
    await mountColumn(GROUPS)
    await click(findTitle('Eins'))
    await click(findTitle('Drei'))
    findNavigation().scrollTop = LAST_GROUP
    const place = measureTop(findTitle('Drei'))
    await click(findTitle('Drei'))
    expect(findGroup('Drei').open).toBe(false)
    expect(measureTop(findTitle('Drei'))).toBe(place)
    await click(findTitle('Drei'))
    expect(findGroup('Drei').open).toBe(true)
    expect(measureTop(findTitle('Drei'))).toBe(place)
  })

  it('gives the column its own room again with the next click', async () => {
    await mountColumn(GROUPS)
    await click(findTitle('Eins'))
    await click(findTitle('Drei'))
    const room = findNavigation().style.getPropertyValue('--dbf-list-room')
    findNavigation().scrollTop = LAST_GROUP
    await click(findTitle('Drei'))
    expect(findNavigation().style.getPropertyValue('--dbf-list-room')).not.toBe(room)
    findNavigation().scrollTop = 0
    await click(findTitle('Drei'))
    expect(findNavigation().style.getPropertyValue('--dbf-list-room')).toBe(room)
  })

  it.each(['Eins', 'Zwei', 'Drei'])(
    'stays in its place at the end of the page: „%s“',
    async (group) => {
      await mountColumn(GROUPS)
      scrollToEnd()
      const place = measureTop(findTitle(group))
      for (const isOpen of [true, false, true, false]) {
        await click(findTitle(group))
        expect(findGroup(group).open).toBe(isOpen)
        expect(measureTop(findTitle(group))).toBe(place)
      }
    },
  )

  it('lets a column at the end of the page get no higher than it has room', async () => {
    await mountColumn(GROUPS)
    scrollToEnd()
    const { bottom } = findNavigation().getBoundingClientRect()
    await click(findTitle('Zwei'))
    expect(findNavigation().getBoundingClientRect().bottom).toBe(view.window - FRAME.footer)
    expect(bottom).toBeLessThan(view.window - FRAME.footer)
  })

  it('stays in its place on a page that is no higher than its column', async () => {
    view.text = 100
    await mountColumn(GROUPS)
    await click(findTitle('Drei'))
    scrollPage(60)
    const place = measureTop(findTitle('Drei'))
    await click(findTitle('Drei'))
    expect(window.scrollY).toBe(60)
    expect(measureTop(findTitle('Drei'))).toBe(place)
  })

  it.each([
    ['scroll the page', (): void => scrollPage(1000)],
    ['give the window another size', (): Promise<void> => resizeWindow(true, 500)],
  ])('leaves the height to the column as soon as people %s', async (_, change) => {
    await mountColumn(GROUPS)
    scrollToEnd()
    await click(findTitle('Zwei'))
    window.dispatchEvent(new Event('scroll'))
    await waitForPicture()
    expect(readHeight()).not.toEqual(OWN_HEIGHT)
    await change()
    await waitForPicture()
    expect(readHeight()).toEqual(OWN_HEIGHT)
    scrollToEnd()
    await click(findTitle('Zwei'))
    expect(readHeight()).not.toEqual(OWN_HEIGHT)
    await change()
    await waitForPicture()
    expect(readHeight()).toEqual(OWN_HEIGHT)
  })

  it('comes into view as a whole if an edge of the column has cut it', async () => {
    await mountColumn(GROUPS)
    await click(findTitle('Eins'))
    const { bottom } = findNavigation().getBoundingClientRect()
    findNavigation().scrollTop =
      measureTop(findTitle('Drei')) + ROW / 4 - Math.min(bottom, view.window)
    await click(findTitle('Drei'))
    expect(findTitle('Drei').getBoundingClientRect().bottom).toBe(view.window)
    findNavigation().scrollTop +=
      measureTop(findTitle('Zwei')) - measureTop(findNavigation()) + ROW / 4
    await click(findTitle('Zwei'))
    expect(measureTop(findTitle('Zwei'))).toBe(measureTop(findNavigation()))
  })

  it('stays in its place when people click twice before they see the next picture', async () => {
    await mountColumn(GROUPS)
    await click(findTitle('Eins'))
    await click(findTitle('Drei'))
    findNavigation().scrollTop = LAST_GROUP
    const place = measureTop(findTitle('Drei'))
    await click(findTitle('Drei'), 2)
    expect(findGroup('Drei').open).toBe(true)
    expect(measureTop(findTitle('Drei'))).toBe(place)
  })

  it('has nothing left to do if the column has gone before the next picture', async () => {
    const column = await mountColumn(GROUPS)
    const problems: string[] = []
    window.addEventListener('error', ({ message }) => problems.push(message), { once: true })
    findTitle('Eins').click()
    column.unmount()
    scrollPage(100)
    await waitForPicture()
    expect(problems).toEqual([])
  })
})

describe('the title of a menu above the text', () => {
  /**
   * Finds the title of the menu.
   *
   * @returns The title.
   */
  function findMenuTitle(): HTMLElement {
    return document.querySelector<HTMLElement>('.navigation-menu-title')!
  }

  it('stays in its place although the page gets too short for that', async () => {
    view.text = 200
    await mountMenu(GROUPS)
    await click(findMenuTitle())
    for (const group of ['Eins', 'Zwei', 'Drei']) await click(findTitle(group))
    scrollPage(FRAME.header)
    expect(measureTop(findMenuTitle())).toBe(0)
    await click(findMenuTitle())
    expect(measureTop(findMenuTitle())).toBe(0)
    await click(findMenuTitle())
    expect(measureTop(findMenuTitle())).toBe(0)
  })

  it('keeps the titles of its groups in their place, too', async () => {
    view.text = 200
    await mountMenu(GROUPS)
    await click(findMenuTitle())
    await click(findTitle('Drei'))
    scrollPage(1000)
    const place = measureTop(findTitle('Drei'))
    await click(findTitle('Drei'))
    expect(measureTop(findTitle('Drei'))).toBe(place)
  })

  it('gives the page its own length again when people scroll back to where it needs no more', async () => {
    view.text = 300
    await mountMenu(GROUPS)
    await click(findMenuTitle())
    await click(findTitle('Eins'))
    scrollPage(FRAME.header)
    await click(findMenuTitle())
    const { style } = document.documentElement
    const end = FRAME.header + ROW + view.text + FRAME.footer - view.window
    window.dispatchEvent(new Event('scroll'))
    expect(style.minBlockSize).not.toBe('')
    scrollPage(end + 1)
    expect(style.minBlockSize).not.toBe('')
    scrollPage(end)
    expect(style.minBlockSize).toBe('')
    expect(window.scrollY).toBe(end)
  })

  it('leaves a page alone that is long enough', async () => {
    await mountMenu(GROUPS)
    await click(findMenuTitle())
    scrollPage(FRAME.header)
    await click(findMenuTitle())
    expect(measureTop(findMenuTitle())).toBe(0)
    expect(document.documentElement.hasAttribute('style')).toBe(false)
  })
})

describe('a click on anything else', () => {
  it('leaves the navigation as it is', async () => {
    await mountColumn(GROUPS)
    await click(findTitle('Eins'))
    scrollToEnd()
    findNavigation().querySelector<HTMLElement>('ul')!.click()
    await waitForPicture()
    expect(readHeight()).toEqual(OWN_HEIGHT)
  })
})
