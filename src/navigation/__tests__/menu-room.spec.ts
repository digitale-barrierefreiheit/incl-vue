/**
 * Checks that a menu says in the HTML whether its row has room for all entries.
 *
 * @module
 */
import type { VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mountExample } from '../../__tests__/examples.ts'

/**
 * Whether the row is wide, so that the CSS hides the title of the menu.
 */
let isWide = false

/**
 * Tells the menu that the browser has drawn its title in another size.
 */
let resize: (() => void) | undefined

/**
 * Whether the menu still watches its title.
 */
let isWatched = false

/**
 * Stands in for what jsdom does not know because it draws no page.
 */
class RowObserver {
  /**
   * Notes whom to tell about a new size.
   *
   * @param callback - Called with every new size.
   */
  constructor(callback: () => void) {
    resize = callback
  }

  /**
   * Begins to watch.
   */
  observe(): void {
    isWatched = true
  }

  /**
   * Ends the watch.
   */
  disconnect(): void {
    isWatched = false
  }
}

/**
 * Gives the row another width.
 *
 * @param wide - Whether all entries have room.
 */
function changeWidth(wide: boolean): void {
  isWide = wide
  resize?.()
}

/**
 * Shows a row with a menu.
 *
 * @returns The mounted row.
 */
function mountRow(): VueWrapper {
  return mountExample(`
    <DbfNavigation label="Bereiche" row menu-title="Menü">
      <DbfNavigationList>
        <DbfNavigationLink to="/marke">Marke</DbfNavigationLink>
      </DbfNavigationList>
    </DbfNavigation>`)
}

/**
 * Shows a row with a menu.
 *
 * @returns The menu.
 */
function openRow(): HTMLDetailsElement {
  return mountRow().get('details').element
}

describe('a menu', () => {
  beforeEach(() => {
    isWide = false
    vi.stubGlobal('ResizeObserver', RowObserver)
    HTMLElement.prototype.checkVisibility = () => !isWide
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    Reflect.deleteProperty(HTMLElement.prototype, 'checkVisibility')
  })

  it('stays closed in a narrow row until someone opens it', () => {
    const menu = openRow()
    expect(menu.open).toBe(false)
    menu.open = true
    changeWidth(false)
    expect(menu.open).toBe(true)
    expect(menu.hasAttribute('data-has-room')).toBe(false)
  })

  it('is open in a wide row, and says that nobody has opened it', () => {
    isWide = true
    const menu = openRow()
    expect(menu.open).toBe(true)
    expect(menu.hasAttribute('data-has-room')).toBe(true)
  })

  it('follows the width of its row', () => {
    const menu = openRow()
    changeWidth(true)
    expect(menu.open).toBe(true)
    changeWidth(false)
    expect(menu.open).toBe(false)
    expect(menu.hasAttribute('data-has-room')).toBe(false)
  })

  it('stays open in a row that gets narrow as long as it holds the focus', () => {
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView')
    const menu = openRow()
    changeWidth(true)
    menu.querySelector('a')!.focus()
    changeWidth(false)
    expect(menu.open).toBe(true)
    expect(menu.hasAttribute('data-has-room')).toBe(false)
    expect(scrollIntoView).toHaveBeenLastCalledWith({ block: 'nearest' })
  })

  it('no longer watches its row when it has gone', () => {
    const row = mountRow()
    expect(isWatched).toBe(true)
    row.unmount()
    expect(isWatched).toBe(false)
  })

  it('leaves everything to people in a browser that always shows its title', () => {
    Reflect.deleteProperty(HTMLElement.prototype, 'checkVisibility')
    isWide = true
    expect(openRow().open).toBe(false)
  })
})
