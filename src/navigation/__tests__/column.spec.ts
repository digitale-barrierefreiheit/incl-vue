/**
 * Checks what a navigation needs while it stands beside the text as a column: room for its last entries, and
 * no stop of the Tab key.
 *
 * @module
 */
import { flushPromises, type VueWrapper } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { mountExample } from '../../__tests__/examples.ts'
import { makeRoom } from '../column.ts'
import {
  EDGE,
  findNavigation,
  FRAME,
  mountColumn,
  mountMenu,
  ROW,
  resizeWindow,
  useDrawnPage,
  view,
} from './drawn-page.ts'
import { findGroup } from './groups.ts'

/**
 * Room that a column needs because it stands lower at the start of the page than later.
 */
const WAY_TO_THE_TOP = `${FRAME.header - EDGE}px`

/**
 * Writes a list of entries with a closed group at its end.
 *
 * @param count - Number of entries above the group.
 * @returns The template.
 */
function writeEntries(count: number): string {
  return `
    <DbfNavigationList>
      <DbfNavigationLink v-for="entry in ${count}" :key="entry" :to="'/' + entry">
        {{ entry }}
      </DbfNavigationLink>
      <li>
        <DbfNavigationGroup title="Mehr">
          <DbfNavigationLink v-for="entry in 9" :key="entry" :to="'/mehr/' + entry">
            {{ entry }}
          </DbfNavigationLink>
        </DbfNavigationGroup>
      </li>
    </DbfNavigationList>`
}

/**
 * Shows a column with entries and a closed group.
 *
 * @param count - Number of entries above the group.
 * @returns The column.
 */
function mountEntries(count: number): Promise<VueWrapper> {
  return mountColumn({ template: writeEntries(count) })
}

/**
 * Reads the room that the column has below its last entry.
 *
 * @returns The room as the CSS of the design system knows it.
 */
function readRoom(): string {
  return findNavigation().style.getPropertyValue('--dbf-list-room')
}

/**
 * Waits until the browser has told that a group has opened or closed.
 *
 * @param group - The group.
 */
async function waitForToggle(group: HTMLDetailsElement): Promise<void> {
  await new Promise((resolve) => group.addEventListener('toggle', resolve, { once: true }))
  await flushPromises()
}

useDrawnPage()

describe('a column beside the text', () => {
  it('has as much room below its last entry as it stands lower at the start of the page', async () => {
    await mountEntries(20)
    expect(readRoom()).toBe(WAY_TO_THE_TOP)
    expect(findNavigation().style.position).toBe('')
  })

  it('needs no room if all entries fit into the window at the start of the page', async () => {
    await mountEntries(Math.floor((view.window - FRAME.header) / ROW) - 1)
    expect(readRoom()).toBe('0px')
  })

  it('has the same room wherever the page is scrolled', async () => {
    view.scrollY = 700
    await mountEntries(20)
    expect(readRoom()).toBe(WAY_TO_THE_TOP)
  })

  it('gets room when the browser itself opens a group, as for a search in the page', async () => {
    await mountEntries(5)
    expect(readRoom()).toBe('0px')
    findGroup('Mehr').open = true
    await waitForToggle(findGroup('Mehr'))
    expect(readRoom()).toBe(WAY_TO_THE_TOP)
  })

  it('gets room in a window that gets lower, and stays where people have scrolled it', async () => {
    view.window = 1000
    await mountEntries(17)
    expect(readRoom()).toBe('0px')
    await resizeWindow(true, 600)
    expect(readRoom()).toBe(WAY_TO_THE_TOP)
    findNavigation().scrollTop = 80
    await resizeWindow(true, 500)
    expect(findNavigation().scrollTop).toBe(80)
  })

  it('gets the room that it needs to come back to the place where people have left it', async () => {
    await mountEntries(20)
    const { scrollHeight } = findNavigation()
    makeRoom(findNavigation(), scrollHeight)
    expect(findNavigation().scrollTop).toBe(scrollHeight)
    makeRoom(findNavigation(), 0)
    expect(readRoom()).toBe(WAY_TO_THE_TOP)
  })

  it('has nothing left to do when a group tells that it has opened after the column has gone', async () => {
    const column = await mountEntries(20)
    const group = findGroup('Mehr')
    const problems: string[] = []
    window.addEventListener('error', ({ message }) => problems.push(message), { once: true })
    column.unmount()
    group.dispatchEvent(new Event('toggle'))
    expect(problems).toEqual([])
  })

  it('is no stop of the Tab key, which it would be in Firefox', async () => {
    await mountEntries(20)
    expect(findNavigation().getAttribute('tabindex')).toBe('-1')
  })

  it('needs nothing in a low window, where the CSS of an app lets it scroll away with the page', async () => {
    view.edge = -40_000
    await mountEntries(20)
    expect(findNavigation().getAttributeNames()).toEqual(['class', 'aria-label'])
  })

  it('may be the whole header of an app, with everything in one column', async () => {
    const page = mountExample(
      `<div class="app-frame-in-one-column">
        <header class="app-header">
          <DbfNavigation label="Bereiche">${writeEntries(20)}</DbfNavigation>
        </header>
      </div>`,
    )
    await flushPromises()
    await resizeWindow(true)
    const header = page.get<HTMLElement>('header').element
    expect(header.getAttribute('tabindex')).toBe('-1')
    expect(header.style.getPropertyValue('--dbf-list-room')).not.toBe('')
    expect(findNavigation().getAttributeNames()).toEqual(['class', 'aria-label'])
  })
})

describe('any other navigation', () => {
  it('stays as it is', async () => {
    await mountMenu({ template: writeEntries(20) })
    window.dispatchEvent(new Event('resize'))
    await flushPromises()
    expect(findNavigation().getAttributeNames()).toEqual(['class', 'aria-label'])
  })

  it('has no attribute of a column any more after the window has got narrow', async () => {
    await mountEntries(20)
    await resizeWindow(false)
    expect(findNavigation().hasAttribute('tabindex')).toBe(false)
    await resizeWindow(true)
    expect(findNavigation().getAttribute('tabindex')).toBe('-1')
  })
})
