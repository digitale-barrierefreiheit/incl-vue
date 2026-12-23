/**
 * Checks the address of a page with Tabs: which section it opens, and that it names the chosen one, in apps
 * with a router and without one.
 *
 * @module
 */
import { flushPromises } from '@vue/test-utils'
import { afterEach, describe, expect, it, onTestFinished, vi } from 'vitest'
import { ref } from 'vue'
import {
  createRouter,
  createWebHashHistory,
  createWebHistory,
  type Router,
  type RouterHistory,
} from 'vue-router'
import { mountExample } from '../../__tests__/examples.ts'
import { useColumn } from './column.ts'
import { findName, listOpenSections } from './shown-tabs.ts'

/**
 * Page with Tabs, and with links to their sections and to a heading in one of them.
 */
const PAGE = `
  <p id="einleitung">Hier steht, wie du mehr Kontrast einstellst.</p>
  <DbfTabs v-model="device" label="Dein Gerät" :heading-level="3">
    <DbfTab id="mac" label="Mac" title="Mehr Kontrast auf dem Mac">Text</DbfTab>
    <DbfTab id="android" label="Android" title="Mehr Kontrast auf Android">
      <h4 id="farben">Farben</h4>
    </DbfTab>
    <DbfTab id="für-windows" label="Windows" title="Mehr Kontrast unter Windows">Text</DbfTab>
  </DbfTabs>`

/**
 * Section that the app knows as the chosen one.
 */
const device = ref<string>()

/**
 * Shows the page at an address in an app without a router.
 *
 * @param address - Address of the page.
 */
async function openPage(address: string): Promise<void> {
  window.history.replaceState({ steps: 3 }, '', address)
  mountExample(PAGE, { device })
  await flushPromises()
}

/**
 * App that keeps every page for later when people leave it.
 */
const KEEPING_APP = `
  <RouterView v-slot="{ Component }">
    <KeepAlive><component :is="Component" /></KeepAlive>
  </RouterView>`

/**
 * Shows the page in an app with a router, which forgets the address of the page after the test.
 *
 * @param address - Address of the page in the app.
 * @param history - How the router writes the pages of the app into the address.
 * @param app - Template of the app.
 * @returns The router.
 */
async function openRoutedPage(
  address: string,
  history: RouterHistory = createWebHistory(),
  app = '<RouterView />',
): Promise<Router> {
  const page = { setup: () => ({ device }), template: PAGE }
  const router = createRouter({
    history,
    routes: [
      { path: '/satzung', component: { template: '<h1>Satzung</h1>' } },
      { path: '/:page(.*)', component: page },
    ],
  })
  onTestFinished(() => history.destroy())
  await router.push(address)
  mountExample(app, {}, [router])
  await flushPromises()
  return router
}

/**
 * Follows a link to a part of the page, as the browser does itself.
 *
 * @param hash - End of the address.
 */
async function followLink(hash: string): Promise<void> {
  const hasArrived = new Promise((resolve) => {
    window.addEventListener('hashchange', resolve, { once: true })
  })
  window.location.hash = hash
  await hasArrived
  await flushPromises()
}

afterEach(() => {
  device.value = undefined
  window.history.replaceState(null, '', '/')
})

describe('the address of a page with Tabs', () => {
  useColumn(true)

  it.each([
    ['/#android', 'android'],
    ['/#farben', 'android'],
    ['/#f%C3%BCr-windows', 'für-windows'],
    ['/#einleitung', 'mac'],
    ['/#gibt-es-nicht', 'mac'],
    ['/', 'mac'],
  ])('opens the section to which it leads: %s', async (address, section) => {
    await openPage(address)
    expect(listOpenSections()).toEqual([section])
    expect(device.value).toBe(section)
  })

  it('opens its section also if the app has chosen another one', async () => {
    device.value = 'mac'
    await openPage('/#android')
    expect(listOpenSections()).toEqual(['android'])
    expect(device.value).toBe('android')
  })

  it('names the chosen section, without a new step for „Zurück“', async () => {
    await openPage('/anleitung?seite=2')
    const steps = window.history.length
    findName('Windows').click()
    await flushPromises()
    expect(window.location.href).toMatch(/\/anleitung\?seite=2#f%C3%BCr-windows$/)
    expect(window.history.length).toBe(steps)
    expect(window.history.state).toEqual({ steps: 3 })
  })

  it('names only the last section while people hold a key', async () => {
    await openPage('/')
    findName('Mac').focus()
    for (const repeat of [false, true, true]) {
      document.activeElement!.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, repeat }),
      )
      await flushPromises()
    }
    expect(listOpenSections()).toEqual(['mac'])
    expect(window.location.hash).toBe('#android')
    document.activeElement!.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true }))
    await flushPromises()
    expect(window.location.hash).toBe('#mac')
  })

  it.each([
    ['#android', '#android'],
    ['#farben', '#farben'],
  ])('leads to a closed section when people follow a link: %s', async (hash, place) => {
    await openPage('/')
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView')
    await followLink(hash)
    expect(listOpenSections()).toEqual(['android'])
    expect(scrollIntoView.mock.contexts).toEqual([document.querySelector(place)])
    expect(device.value).toBe('android')
  })

  it.each(['#mac', '#einleitung'])(
    'leaves everything to the browser when people follow a link to what they see: %s',
    async (hash) => {
      await openPage('/')
      const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView')
      await followLink(hash)
      expect(listOpenSections()).toEqual(['mac'])
      expect(scrollIntoView).not.toHaveBeenCalled()
    },
  )
})

describe('the address of a page with Tabs in an app with a router', () => {
  useColumn(true)

  it('opens the section to which it leads', async () => {
    await openRoutedPage('/anleitung#android')
    expect(listOpenSections()).toEqual(['android'])
  })

  it('names the chosen section in the history of the router, which opens no page', async () => {
    const router = await openRoutedPage('/anleitung?seite=2')
    const entry = window.history.state as Record<string, unknown>
    const hasOpened = vi.fn()
    router.afterEach(hasOpened)
    findName('Android').click()
    await flushPromises()
    expect(router.options.history.location).toBe('/anleitung?seite=2#android')
    expect(window.location.hash).toBe('#android')
    expect(window.history.state).toMatchObject({ position: entry.position })
    expect(hasOpened).not.toHaveBeenCalled()
  })

  it('still names the section when people come back from another page', async () => {
    const router = await openRoutedPage('/anleitung')
    findName('Android').click()
    await flushPromises()
    await router.push('/satzung')
    await flushPromises()
    const hasArrived = new Promise<void>((resolve) => {
      router.afterEach(() => resolve())
    })
    router.back()
    await hasArrived
    expect(router.currentRoute.value.fullPath).toBe('/anleitung#android')
  })

  it('belongs to the page where the router keeps it behind the #', async () => {
    const router = await openRoutedPage('/anleitung', createWebHashHistory())
    findName('Android').click()
    await flushPromises()
    expect(window.location.hash).toBe('#/anleitung#android')
    expect(router.currentRoute.value.fullPath).toBe('/anleitung')
    expect(listOpenSections()).toEqual(['android'])
  })

  it('leads to a closed section when the app opens it, also twice', async () => {
    const router = await openRoutedPage('/anleitung')
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView')
    for (const times of ['once', 'twice']) {
      await router.push('/anleitung#android')
      await flushPromises()
      expect(listOpenSections(), times).toEqual(['android'])
      expect(scrollIntoView.mock.contexts, times).toEqual([document.querySelector('#android')])
      scrollIntoView.mockClear()
      findName('Mac').click()
      await flushPromises()
      expect(listOpenSections(), times).toEqual(['mac'])
    }
  })

  it('leads to a closed section also where the app has kept the page for later', async () => {
    const router = await openRoutedPage('/anleitung', undefined, KEEPING_APP)
    findName('Android').click()
    await flushPromises()
    for (const [address, section] of [
      ['/anleitung', 'android'],
      ['/anleitung#mac', 'mac'],
    ] as const) {
      await router.push('/satzung')
      await flushPromises()
      expect(document.querySelector('.tabs')).toBeNull()
      await router.push(address)
      await flushPromises()
      expect(listOpenSections(), address).toEqual([section])
      expect(device.value, address).toBe(section)
    }
  })

  it('changes nothing when the router refuses to open it', async () => {
    const router = await openRoutedPage('/anleitung')
    router.beforeEach(() => false)
    await router.push('/anleitung#android')
    await flushPromises()
    expect(listOpenSections()).toEqual(['mac'])
  })
})

describe('the address of a page with Tabs in a narrow column', () => {
  useColumn(false)

  it('tells the app which section people have chosen from the list of links', async () => {
    await openPage('/')
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView')
    await followLink('#android')
    expect(device.value).toBe('android')
    expect(scrollIntoView).not.toHaveBeenCalled()
  })
})
