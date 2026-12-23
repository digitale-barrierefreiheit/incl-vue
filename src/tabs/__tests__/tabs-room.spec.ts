/**
 * Checks what happens to someone who reads Tabs when their column gets narrow or wide, as when they zoom or
 * turn their phone: where the text stands then, which section is open, and what has the focus.
 *
 * @module
 */
import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ref } from 'vue'
import { mountExample } from '../../__tests__/examples.ts'
import { changeWidth, useColumn } from './column.ts'
import { measurePlace, scrollUntil, useDrawnPage } from './drawn-page.ts'
import { findName, listOpenSections } from './shown-tabs.ts'

/**
 * Page with Tabs between two long texts.
 */
const PAGE = `
  <p v-for="number in 5" :key="number">Davor</p>
  <KeepAlive>
    <DbfTabs v-if="hasTabs" v-model="device" label="Dein Gerät" :heading-level="3">
      <DbfTab id="mac" label="Mac" title="Auf dem Mac">
        <p v-for="number in 9" :key="number"><a href="/mac">Mac</a></p>
      </DbfTab>
      <DbfTab id="android" label="Android" title="Auf Android">
        <p v-for="number in 9" :key="number"><a href="/android">Android</a></p>
      </DbfTab>
      <DbfTab id="windows" label="Windows" title="Unter Windows">
        <p v-for="number in 9" :key="number"><a href="/windows">Windows</a></p>
      </DbfTab>
    </DbfTabs>
  </KeepAlive>
  <p v-for="number in 9" :key="number" class="below">Danach</p>`

/**
 * Whether the page shows the Tabs, or keeps them for later.
 */
const hasTabs = ref(true)

/**
 * Section that the app knows as the open one.
 */
const device = ref<string>()

/**
 * Opens the page.
 */
async function openPage(): Promise<void> {
  mountExample(PAGE, { hasTabs, device })
  await flushPromises()
}

/**
 * Chooses a section with a click on its name, after which the name has the focus.
 *
 * @param words - Words of the name.
 */
async function choose(words: string): Promise<void> {
  findName(words).click()
  await flushPromises()
}

/**
 * Follows a link of the list to a section, whose title then stands as high in the window as the page lets it.
 *
 * @param sectionId - Id of the section.
 * @param place - Distance of the title to the top of the window.
 */
async function followLink(sectionId: string, place: number): Promise<void> {
  const hasArrived = new Promise((resolve) => {
    window.addEventListener('hashchange', resolve, { once: true })
  })
  window.location.hash = sectionId
  await scrollUntil(`#${sectionId} h3`, place)
  await hasArrived
  await flushPromises()
}

/**
 * Moves the focus with the keyboard.
 *
 * @param selector - Selector of the element that gets it.
 * @returns The element.
 */
function focus(selector: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(selector)!
  element.focus()
  return element
}

beforeEach(() => {
  hasTabs.value = true
  device.value = undefined
})

afterEach(() => {
  window.history.replaceState(null, '', '/')
})

describe('the names of Tabs', () => {
  useColumn(true)
  useDrawnPage()

  it('become links when their column gets narrow, with nothing left of the tabs', async () => {
    await openPage()
    await changeWidth(false)
    const frame = document.querySelector('.tabs')!
    expect(frame.querySelector('ul')!.getAttribute('role')).toBe('list')
    expect(listOpenSections()).toEqual(['mac', 'android', 'windows'])
    expect(
      frame.querySelectorAll(
        '[role]:not(ul), [tabindex], [aria-selected], [aria-controls], [aria-labelledby]',
      ),
    ).toHaveLength(0)
  })

  it('become tabs again when it gets wide, with the same section open', async () => {
    await openPage()
    await choose('Android')
    await changeWidth(false)
    await changeWidth(true)
    expect(document.querySelector('.tabs-list')!.getAttribute('role')).toBe('tablist')
    expect(listOpenSections()).toEqual(['android'])
  })

  it('stay in their place, and with them the title of the first section', async () => {
    await openPage()
    await scrollUntil('.tabs-list', 100)
    await changeWidth(false)
    expect(measurePlace('.tabs-list')).toBe(100)
    await changeWidth(true)
    expect(measurePlace('.tabs-list')).toBe(100)
  })

  it('stay at the upper edge of the window, although browsers round their place to a little above it', async () => {
    await openPage()
    await scrollUntil('.tabs-list', -0.5)
    await changeWidth(false)
    expect(measurePlace('.tabs-list')).toBe(0)
  })

  it('stay as they are while the app keeps them for later', async () => {
    await openPage()
    await choose('Android')
    const frame = document.querySelector('.tabs')!
    hasTabs.value = false
    await flushPromises()
    await changeWidth(false)
    expect(frame.isConnected).toBe(false)
    expect(frame.querySelector('ul')!.getAttribute('role')).toBe('tablist')
    expect(device.value).toBe('android')
  })
})

describe('the text that someone reads', () => {
  useColumn(true)
  useDrawnPage()

  it('stays in its place, far down in a section', async () => {
    await openPage()
    await choose('Android')
    await scrollUntil('#android p:nth-of-type(6)', 15)
    for (const isWide of [false, true]) {
      await changeWidth(isWide)
      expect(measurePlace('#android p:nth-of-type(6)')).toBe(15)
    }
  })

  it('stays in its place, also in the middle of a long paragraph', async () => {
    await openPage()
    await scrollUntil('#mac p:nth-of-type(3)', -50)
    await changeWidth(false)
    expect(measurePlace('#mac p:nth-of-type(3)')).toBe(-150)
    await changeWidth(true)
    expect(measurePlace('#mac p:nth-of-type(3)')).toBe(-50)
  })

  it('stays in its place at the title of a section that they have just chosen', async () => {
    await openPage()
    await scrollUntil('.tabs-list', 100)
    await choose('Windows')
    findName('Windows').blur()
    await changeWidth(false)
    expect(measurePlace('#windows h3')).toBe(170)
  })

  it('comes into the upper third of the window if the title stood below it', async () => {
    await openPage()
    await scrollUntil('.tabs-list', 600)
    await choose('Windows')
    findName('Windows').blur()
    await changeWidth(false)
    expect(measurePlace('#windows h3')).toBe(window.innerHeight / 3)
  })

  it('stays in its place above the Tabs, to which they have gone back after a choice', async () => {
    await openPage()
    await scrollUntil('.tabs-list', 100)
    await choose('Android')
    await scrollUntil('.tabs-list', 600)
    await changeWidth(false)
    expect(document.documentElement.scrollTop).toBe(0)
  })

  it('stays in its place right below the Tabs, whose last paragraph has left the window', async () => {
    await openPage()
    await choose('Android')
    await scrollUntil('.below', 15)
    for (const isWide of [false, true]) {
      await changeWidth(isWide)
      expect(measurePlace('.below')).toBe(15)
    }
  })

  it('stays further down where the browser itself holds it', async () => {
    await openPage()
    await choose('Android')
    await scrollUntil('.below', -200)
    await changeWidth(false, () => {
      document.documentElement.scrollTop += measurePlace('.below') + 200
    })
    expect(measurePlace('.below')).toBe(-200)
  })
})

describe('the section that is open when there is room for tabs again', () => {
  useColumn(false)
  useDrawnPage()

  it('is the last one that people have reached with the upper third of the window', async () => {
    await openPage()
    await scrollUntil('#android h3', window.innerHeight / 3 - 1)
    await changeWidth(true)
    expect(listOpenSections()).toEqual(['android'])
    expect(device.value).toBe('android')
  })

  it('is the one before, as long as the title of the next stands below that', async () => {
    await openPage()
    await scrollUntil('#android h3', window.innerHeight / 3)
    await changeWidth(true)
    expect(listOpenSections()).toEqual(['mac'])
  })

  it('has its names right above the title that people have read, in the window', async () => {
    await openPage()
    await scrollUntil('#android h3', 30)
    await changeWidth(true)
    expect(measurePlace('.tabs-list')).toBe(30)
  })

  it('is the one to which people have followed a link, wherever its title stands in the window', async () => {
    await openPage()
    await followLink('windows', 700)
    await changeWidth(true)
    expect(listOpenSections()).toEqual(['windows'])
  })

  it('is not that one after people have gone back up from it', async () => {
    await openPage()
    await followLink('windows', 100)
    await scrollUntil('#windows h3', 600)
    await changeWidth(true)
    expect(listOpenSections()).toEqual(['android'])
  })

  it('is the one with the link on which people stand with the keyboard', async () => {
    await openPage()
    await scrollUntil('#windows h3', 500)
    focus('#windows a')
    await changeWidth(true)
    expect(listOpenSections()).toEqual(['windows'])
    expect(measurePlace('#windows a')).toBe(window.innerHeight / 3)
  })

  it('is the one with the focus while people read something else', async () => {
    await openPage()
    focus('#android a')
    await scrollUntil('.below', -500)
    await changeWidth(true)
    expect(listOpenSections()).toEqual(['android'])
  })

  it('is the one whose name has the focus', async () => {
    await openPage()
    await scrollUntil('.tabs-list', 200)
    focus('#windows-tab')
    await changeWidth(true)
    expect(listOpenSections()).toEqual(['windows'])
    expect(document.activeElement).toBe(findName('Windows'))
  })

  it('is the one that people have read last if they read something else now', async () => {
    await openPage()
    await scrollUntil('#android h3', 30)
    await scrollUntil('.below', -500)
    await changeWidth(true)
    expect(listOpenSections()).toEqual(['android'])
  })
})

describe('the section that the app knows while the names are links', () => {
  useColumn(true)
  useDrawnPage()

  it('is the last open one, whatever people read, until there is room for tabs again', async () => {
    await openPage()
    await choose('Android')
    await changeWidth(false)
    await scrollUntil('#windows h3', 30)
    expect(device.value).toBe('android')
    await changeWidth(true)
    expect(device.value).toBe('windows')
  })
})

describe('the focus', () => {
  useColumn(true)
  useDrawnPage()

  it('comes along from a name to its section, which is a group with this name then', async () => {
    await openPage()
    await scrollUntil('.tabs-list', 100)
    await choose('Android')
    await changeWidth(false)
    const section = document.querySelector<HTMLElement>('#android')!
    expect(document.activeElement).toBe(section)
    expect(section.getAttribute('role')).toBe('group')
    expect(section.getAttribute('aria-labelledby')).toBe('android-tab')
    expect(section.tabIndex).toBe(-1)
    await changeWidth(true)
    expect(document.activeElement).toBe(section)
    expect(section.getAttribute('role')).toBe('tabpanel')
    expect(section.tabIndex).toBe(0)
  })

  it('stays on a section, which is a group while the names are links', async () => {
    await openPage()
    await choose('Android')
    const section = focus('#android')
    await scrollUntil('#android p:nth-of-type(4)', 40)
    await changeWidth(false)
    expect(document.activeElement).toBe(section)
    expect(section.getAttribute('role')).toBe('group')
  })

  it('stays on a name as long as the names stand in the window', async () => {
    await openPage()
    await scrollUntil('.tabs-list', 100)
    focus('#mac-tab')
    for (const isWide of [false, true]) {
      await changeWidth(isWide)
      expect(document.activeElement).toBe(findName('Mac'))
    }
  })

  it('stays on a link, which stays in its place', async () => {
    await openPage()
    await choose('Android')
    const link = focus('#android p:nth-of-type(6) a')
    await scrollUntil('#android p:nth-of-type(6) a', 200)
    for (const isWide of [false, true]) {
      await changeWidth(isWide)
      expect(document.activeElement).toBe(link)
      expect(measurePlace('#android p:nth-of-type(6) a')).toBe(200)
    }
  })

  it('comes along to the section that people read now', async () => {
    await openPage()
    await changeWidth(false)
    focus('#mac a')
    await scrollUntil('#windows p', 10)
    await changeWidth(true)
    expect(listOpenSections()).toEqual(['windows'])
    expect(document.activeElement).toBe(document.querySelector('#windows'))
  })

  it('goes nowhere if nothing in the Tabs has it', async () => {
    await openPage()
    await scrollUntil('#mac p:nth-of-type(4)', 40)
    await changeWidth(false)
    expect(document.activeElement).toBe(document.body)
  })
})
