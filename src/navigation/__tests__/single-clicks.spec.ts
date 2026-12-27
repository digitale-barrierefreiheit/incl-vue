/**
 * Checks that a double click on a link in a column beside the text counts once.
 *
 * @module
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mountColumn, mountMenu, useDrawnPage, type Content } from './drawn-page.ts'
import { findGroup } from './groups.ts'

/**
 * Links to the sections of a page, and a group of links.
 */
const SECTIONS: Content = {
  template: `
    <DbfNavigationList>
      <DbfNavigationLink to="#warum">Warum</DbfNavigationLink>
      <DbfNavigationLink to="#wie">Wie</DbfNavigationLink>
    </DbfNavigationList>
    <DbfNavigationGroup title="Mehr">
      <DbfNavigationLink to="#quellen">Quellen</DbfNavigationLink>
    </DbfNavigationGroup>`,
}

/**
 * Clicks on something in the navigation.
 *
 * @param selector - Selector of the element.
 * @param count - How often the pointer has clicked at this place, or 0 for a key.
 * @returns Whether the browser answers the click.
 */
function click(selector: string, count: number): boolean {
  const options = { bubbles: true, cancelable: true, detail: count }
  return document.querySelector(selector)!.dispatchEvent(new MouseEvent('click', options))
}

useDrawnPage()

describe('a double click', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout'] })
  })

  afterEach(() => {
    vi.runAllTimers()
    vi.useRealTimers()
  })

  it('on a link in a column counts once, because the column moves when the page scrolls', async () => {
    await mountColumn(SECTIONS)
    expect(click('a[href="#warum"]', 1)).toBe(true)
    vi.advanceTimersByTime(499)
    expect(click('a[href="#wie"]', 2)).toBe(false)
    vi.advanceTimersByTime(1)
    expect(click('a[href="#wie"]', 1)).toBe(true)
  })

  it('counts once too if the click brings another page with a navigation of its own', async () => {
    const page = await mountColumn(SECTIONS)
    const link = document.querySelector('a[href="#warum"]')!
    link.addEventListener('click', () => page.unmount())
    click('a[href="#warum"]', 1)
    await mountColumn(SECTIONS)
    expect(click('a[href="#wie"]', 2)).toBe(false)
  })

  it('does not begin with a key', async () => {
    await mountColumn(SECTIONS)
    expect(click('a[href="#warum"]', 0)).toBe(true)
    expect(click('a[href="#wie"]', 1)).toBe(true)
  })

  it('on a link in a menu counts twice, because the menu stays where it is', async () => {
    await mountMenu(SECTIONS)
    expect(click('a[href="#warum"]', 1)).toBe(true)
    expect(click('a[href="#warum"]', 2)).toBe(true)
  })

  it('on the title of a group counts twice, because the title stays where it is', async () => {
    await mountColumn(SECTIONS)
    click('.navigation-group-title', 1)
    expect(findGroup('Mehr').open).toBe(true)
    click('.navigation-group-title', 2)
    expect(findGroup('Mehr').open).toBe(false)
  })
})
