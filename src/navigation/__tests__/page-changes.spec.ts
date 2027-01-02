/**
 * Checks what happens when an app opens another page without loading it anew, and when people come back:
 * where the focus goes, and what becomes of the menu and its groups.
 *
 * @module
 */
import { config, flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest'
import { defineComponent, ref } from 'vue'
import { createRouter, createWebHistory, type Router, type RouteRecordRaw } from 'vue-router'
import { waitForDrawing } from '../../__tests__/drawing.ts'
import { mountExample } from '../../__tests__/examples.ts'
import { useColumn } from '../../tabs/__tests__/column.ts'
import { clickTitle, findGroup, listOpenGroups } from './groups.ts'

/**
 * Creates a page of the app.
 *
 * @param path - Path of the page.
 * @param template - Template of the page.
 * @param setup - Prepares what the template uses.
 * @returns The route that opens the page.
 */
function definePage(
  path: string,
  template: string,
  setup?: () => Record<string, unknown> | Promise<Record<string, unknown>>,
): RouteRecordRaw {
  return { path, component: defineComponent({ setup, template }) }
}

/**
 * Whether the page with the events has its data.
 */
const hasEvents = ref(false)

/**
 * Page with the same instructions for several devices.
 */
const INSTRUCTIONS = `
  <div>
    <h1 data-top="-900">Anleitung</h1>
    <DbfTabs label="Dein Gerät" :heading-level="2">
      <DbfTab id="mac" label="Mac" title="Auf dem Mac">Text</DbfTab>
      <DbfTab id="android" label="Android" title="Auf Android">
        <RouterLink to="/kontakt" data-top="600">Kontakt</RouterLink>
      </DbfTab>
    </DbfTabs>
  </div>`

/**
 * Page with cards in a carousel.
 */
const TOPICS = `
  <div>
    <h1 data-top="-900">Themen</h1>
    <DbfCarousel label="Themen" item-label="Thema">
      <DbfCard v-for="topic in ['recht', 'technik', 'alltag']" :to="'/kb/' + topic" :heading-level="2">
        <template #title>{{ topic }}</template>
        <p>Text</p>
      </DbfCard>
    </DbfCarousel>
  </div>`

/**
 * Pages of the app.
 */
const PAGES: RouteRecordRaw[] = [
  definePage('/', '<div><h1 data-top="200">Start</h1><p>Text</p></div>'),
  definePage(
    '/kb',
    `<h1 data-top="-900">Wissen</h1>
     <p data-top="-20">Einleitung</p>
     <p data-top="300">Absatz</p>
     <h2 id="themen" data-top="500">Themen</h2>
     <a href="#themen" data-top="550">Zu den Themen</a>
     <RouterLink to="/kb/recht" data-top="600">Recht</RouterLink>
     <RouterLink to="/kontakt" data-top="4000">Kontakt</RouterLink>`,
  ),
  definePage('/kb/:topic', '<h1 data-top="200">{{ $route.params.topic }}</h1>'),
  definePage(
    '/satzung',
    `<h1 data-top="-900">Satzung</h1>
     <p data-top="-20">Paragraf 1</p>
     <p data-top="300">Paragraf 2</p>`,
  ),
  definePage(
    '/fragen',
    `<h1>Fragen</h1>
     <section id="kosten"><h2>Kosten</h2></section>
     <DbfDisclosure id="dauer" title="Wie lange dauert es?">Lange.</DbfDisclosure>`,
  ),
  definePage('/termine', '<p v-if="!hasEvents">Lädt …</p><h1 v-else>Termine</h1>', () => ({
    hasEvents,
  })),
  definePage('/anleitung', INSTRUCTIONS),
  definePage('/themen', TOPICS),
  definePage(
    '/schritt/:step',
    '<p class="kicker">Schritt 2 von 3</p><h1>Wie viel geprüft wird</h1>',
  ),
  definePage(
    '/schritt-mit-hinweis',
    `<p class="kicker">Schritt 3 von 3</p>
     <h1 aria-describedby="hinweis">Wer bis wann prüft</h1><p id="hinweis">Fast fertig.</p>`,
  ),
  definePage('/suche/:words', '<h1>Suche nach {{ $route.params.words }}</h1>'),
  definePage(
    '/kontakt',
    `<h1>Kontakt</h1><input @vue:mounted="({ el }) => el.focus()" aria-label="Name" />`,
  ),
]

/**
 * Frame of the app, which stays when the page changes.
 */
const FRAME = `
  <DbfNavigation label="Bereiche" row menu-title="Menü">
    <DbfNavigationList>
      <DbfNavigationLink to="/kb">Wissen</DbfNavigationLink>
      <DbfNavigationLink to="/fragen">Fragen</DbfNavigationLink>
    </DbfNavigationList>
  </DbfNavigation>
  <input id="suche" aria-label="Suche" />
  <main><RouterView /></main>`

/**
 * The same frame in an app that blends its pages into each other, as apps with Nuxt often do.
 */
const BLENDING_FRAME = FRAME.replace(
  '<RouterView />',
  `<RouterView v-slot="{ Component }">
    <Transition mode="out-in">
      <Suspense><component :is="Component" /></Suspense>
    </Transition>
  </RouterView>`,
)

/**
 * Frame of an app that has the links of its navigation in groups. The app may have a model for one of them.
 */
const FRAME_WITH_GROUPS = `
  <DbfNavigation label="Kapitel" menu-title="Kapitel">
    <DbfNavigationGroup title="Wissen">
      <DbfNavigationLink to="/kb">Alles</DbfNavigationLink>
      <DbfNavigationLink to="/kb/recht">Recht</DbfNavigationLink>
    </DbfNavigationGroup>
    <DbfNavigationGroup title="Hilfe">
      <DbfNavigationLink to="/fragen">Fragen</DbfNavigationLink>
    </DbfNavigationGroup>
    <DbfNavigationGroup title="Verein">
      <DbfNavigationLink to="/satzung">Satzung</DbfNavigationLink>
    </DbfNavigationGroup>
  </DbfNavigation>
  <main><RouterView /></main>`

/**
 * Finds an element that has to be on the page.
 *
 * @param selector - Selector of the element.
 * @returns The element.
 */
function find<Found extends HTMLElement>(selector: string): Found {
  return document.querySelector<Found>(selector)!
}

/**
 * Opens the app, which ends with the test.
 *
 * @param address - Address of its first page.
 * @param state - What the browser knows of the page if it has been open before.
 * @param frame - Frame of the app.
 * @param values - Values that the frame uses.
 * @returns The router of the app.
 */
async function openApp(
  address: string,
  state?: Record<string, unknown>,
  frame = FRAME,
  values: Record<string, unknown> = {},
): Promise<Router> {
  window.history.replaceState(state, '', address)
  const router = createRouter({ history: createWebHistory(), routes: PAGES })
  onTestFinished(() => router.options.history.destroy())
  mountExample(frame, values, [router])
  await router.isReady()
  await flushPromises()
  return router
}

/**
 * Follows a link with the keyboard.
 *
 * @param link - Link on the page.
 */
async function followLink(link: HTMLElement): Promise<void> {
  link.focus()
  link.click()
  await waitForDrawing()
}

/**
 * Waits until the browser has gone to another entry of the history and its page stands there.
 *
 * @param leave - Leaves the current entry.
 */
async function arrive(leave: () => void): Promise<void> {
  const hasArrived = new Promise((resolve) =>
    window.addEventListener('popstate', resolve, { once: true }),
  )
  leave()
  await hasArrived
  await flushPromises()
}

/**
 * Goes back or forward in the history, as with „Zurück“ and „Vorwärts“. The browser itself scrolls to the
 * place that it knows of the entry, before the router opens the page.
 *
 * @param step - Number of entries, negative to go back.
 */
async function travel(step: number): Promise<void> {
  const scrollByItself = (): void => void vi.stubGlobal('scrollY', 50)
  await arrive(() => {
    window.addEventListener('popstate', scrollByItself, { once: true })
    window.history.go(step)
  })
  await waitForDrawing()
}

/**
 * Follows a link to a section of the page, to which the browser itself scrolls at once.
 *
 * @param link - Link on the page.
 */
async function followLinkToSection(link: HTMLElement): Promise<void> {
  await arrive(() => {
    link.click()
    vi.stubGlobal('scrollY', 2000)
  })
}

useColumn(true)

beforeEach(() => {
  hasEvents.value = false
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function place(
    this: Element,
  ) {
    return new DOMRect(0, Number(this.getAttribute('data-top') ?? 0), 100, 20)
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
  window.history.replaceState(null, '', '/')
})

describe('a new page', () => {
  it('has the focus on its title, only this once', async () => {
    await openApp('/')
    await followLink(find('a[href="/kb"]'))
    const title = find('h1')
    expect(title.textContent).toBe('Wissen')
    expect(document.activeElement).toBe(title)
    find('#suche').focus()
    expect(title.hasAttribute('tabindex')).toBe(false)
  })

  it('gets the focus only after the router has scrolled, or a low window would not show its title', async () => {
    const router = await openApp('/')
    await router.push('/kb')
    await flushPromises()
    expect(find('h1').textContent).toBe('Wissen')
    expect(document.activeElement).toBe(document.body)
    await waitForDrawing()
    expect(document.activeElement).toBe(find('h1'))
  })

  it('is read out with the line above its title, which says how far people are', async () => {
    const router = await openApp('/')
    await router.push('/schritt/2')
    await waitForDrawing()
    expect(find('h1').ariaDescribedByElements).toEqual([find('.kicker')])
  })

  it('keeps the description that the app has given to its title', async () => {
    const router = await openApp('/')
    await router.push('/schritt-mit-hinweis')
    await waitForDrawing()
    expect(document.activeElement).toBe(find('h1'))
    expect(find('h1').ariaDescribedByElements).toBeUndefined()
  })

  it('keeps the focus on its title while people look into another window', async () => {
    await openApp('/')
    await followLink(find('a[href="/kb"]'))
    find('h1').dispatchEvent(new FocusEvent('blur'))
    expect(document.activeElement).toBe(find('h1'))
    expect(find('h1').tabIndex).toBe(-1)
  })

  it('comes with a closed menu', async () => {
    await openApp('/')
    find<HTMLDetailsElement>('details').open = true
    await followLink(find('a[href="/kb"]'))
    expect(find<HTMLDetailsElement>('details').open).toBe(false)
  })

  it('leaves a menu open that a wide row shows anyway', async () => {
    await openApp('/')
    const menu = find<HTMLDetailsElement>('details')
    menu.open = true
    menu.toggleAttribute('data-has-room', true)
    await followLink(find('a[href="/kb"]'))
    expect(menu.open).toBe(true)
  })

  it.each([
    ['#kosten', 'Kosten'],
    ['#dauer', 'Wie lange dauert es?'],
    ['#gibt-es-nicht', 'Fragen'],
  ])(
    'has the focus on the title of the section to which the link leads: %s',
    async (hash, title) => {
      const router = await openApp('/')
      await router.push(`/fragen${hash}`)
      await waitForDrawing()
      expect(document.activeElement?.textContent).toBe(title)
    },
  )

  it('has the focus on the title of a section of its Tabs, but only after these have opened it', async () => {
    vi.spyOn(console, 'info').mockImplementation(() => undefined)
    vi.spyOn(config.global.stubs, 'transition', 'get').mockReturnValue(false)
    const router = await openApp('/', undefined, BLENDING_FRAME)
    const roles: unknown[] = []
    document.addEventListener(
      'focusin',
      ({ target }) => roles.push((target as Element).parentElement?.getAttribute('role')),
      { once: true },
    )
    await router.push('/anleitung#android')
    await vi.waitUntil(() => document.activeElement?.textContent === 'Auf Android')
    expect(roles).toEqual(['tabpanel'])
  })

  it('is searched for a section only if the address names one, or Firefox would warn', async () => {
    const findById = vi.spyOn(document, 'getElementById')
    await openApp('/')
    await followLink(find('a[href="/kb"]'))
    expect(document.activeElement).toBe(find('h1'))
    expect(findById).not.toHaveBeenCalledWith('')
  })

  it('gets the focus as soon as it has a title', async () => {
    const router = await openApp('/')
    find('a[href="/kb"]').focus()
    await router.push('/termine')
    await waitForDrawing()
    expect(document.activeElement).toBe(find('a[href="/kb"]'))
    hasEvents.value = true
    await waitForDrawing()
    expect(document.activeElement).toBe(find('h1'))
  })

  it('gets the focus also if it only changes the words of its title', async () => {
    const router = await openApp('/kb/recht')
    await router.push('/kb/technik')
    await waitForDrawing()
    expect(document.activeElement?.textContent).toBe('technik')
  })

  it('leaves the focus where someone is typing', async () => {
    const router = await openApp('/suche/log')
    find('#suche').focus()
    await router.push('/suche/logo')
    await waitForDrawing()
    expect(find('h1').textContent).toBe('Suche nach logo')
    expect(document.activeElement).toBe(find('#suche'))
  })

  it('leaves the focus where the app itself has put it', async () => {
    const router = await openApp('/kb')
    await router.push('/kontakt')
    await waitForDrawing()
    expect(document.activeElement).toBe(find('main input'))
  })

  it.each(['/kb?seite=2', '/kb#themen'])(
    'is no other part of the same page: %s',
    async (address) => {
      const router = await openApp('/kb')
      find<HTMLDetailsElement>('details').open = true
      find('a[href="/kb"]').focus()
      await router.push(address)
      await waitForDrawing()
      expect(document.activeElement).toBe(find('a[href="/kb"]'))
      expect(find<HTMLDetailsElement>('details').open).toBe(true)
    },
  )

  it('is not the first page of the app', async () => {
    await openApp('/kb')
    expect(document.activeElement).toBe(document.body)
  })

  it('is no page that the router refuses to open', async () => {
    const router = await openApp('/')
    router.beforeEach(({ path }) => path !== '/kb')
    find<HTMLDetailsElement>('details').open = true
    await followLink(find('a[href="/kb"]'))
    expect(document.activeElement).toBe(find('a[href="/kb"]'))
    expect(find<HTMLDetailsElement>('details').open).toBe(true)
  })
})

describe('a page to which people come back', () => {
  it('has its menu open again, and the focus on the link that they followed', async () => {
    await openApp('/kb')
    find<HTMLDetailsElement>('details').open = true
    find('nav a[href="/fragen"]').dataset.top = '100'
    await followLink(find('nav a[href="/fragen"]'))
    expect(find<HTMLDetailsElement>('details').open).toBe(false)
    await travel(-1)
    expect(find<HTMLDetailsElement>('details').open).toBe(true)
    expect(document.activeElement).toBe(find('nav a[href="/fragen"]'))
  })

  it('has its menu closed if it was closed', async () => {
    await openApp('/kb')
    await followLink(find('main a[href="/kb/recht"]'))
    find<HTMLDetailsElement>('details').open = true
    await travel(-1)
    expect(find<HTMLDetailsElement>('details').open).toBe(false)
    expect(document.activeElement).toBe(find('main a[href="/kb/recht"]'))
  })

  it('stands where it was, and so does a column that scrolls by itself', async () => {
    await openApp('/kb')
    vi.stubGlobal('scrollY', 700)
    find('nav').scrollTop = 80
    await followLink(find('main a[href="/kb/recht"]'))
    find('nav').scrollTop = 0
    await travel(-1)
    expect(find('nav').scrollTop).toBe(80)
    expect(window.scrollTo).toHaveBeenLastCalledWith({ left: 0, top: 700, behavior: 'instant' })
  })

  it('has the card in view that they followed in a carousel, before the window goes to its place', async () => {
    await openApp('/themen')
    await followLink(find('a[href="/kb/alltag"]'))
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView')
    await travel(-1)
    const link = find('a[href="/kb/alltag"]')
    expect(document.activeElement).toBe(link)
    expect(new Set(scrollIntoView.mock.contexts)).toEqual(new Set([link.closest('li')]))
    expect(scrollIntoView).toHaveBeenLastCalledWith({
      block: 'nearest',
      inline: 'nearest',
      behavior: 'instant',
    })
    const [listMoved, windowMoved] = [scrollIntoView, vi.mocked(window.scrollTo)].map(({ mock }) =>
      mock.invocationCallOrder.at(-1)!,
    )
    expect(windowMoved).toBeGreaterThan(listMoved!)
  })

  it('stands where it was also if the router has scrolled elsewhere in the meantime', async () => {
    await openApp('/kb')
    vi.stubGlobal('scrollY', 700)
    await followLink(find('main a[href="/kb/recht"]'))
    await arrive(() => window.history.back())
    window.scrollTo({ left: 0, top: 0 })
    await waitForDrawing()
    expect(window.scrollTo).toHaveBeenLastCalledWith({ left: 0, top: 700, behavior: 'instant' })
  })

  it('stands where it was, with the focus on the link, also if people go back twice at once', async () => {
    await openApp('/kb')
    vi.stubGlobal('scrollY', 700)
    await followLink(find('main a[href="/kb/recht"]'))
    vi.stubGlobal('scrollY', 0)
    await followLink(find('nav a[href="/fragen"]'))
    vi.useFakeTimers({ toFake: ['requestAnimationFrame'] })
    await arrive(() => window.history.back())
    await arrive(() => window.history.back())
    vi.runAllTimers()
    expect(find('h1').textContent).toBe('Wissen')
    expect(document.activeElement).toBe(find('main a[href="/kb/recht"]'))
    expect(window.scrollTo).toHaveBeenLastCalledWith({ left: 0, top: 700, behavior: 'instant' })
  })

  it('stands where people have followed a link to one of its sections', async () => {
    await openApp('/kb')
    const link = find('main a[href="#themen"]')
    vi.stubGlobal('scrollY', 700)
    await followLinkToSection(link)
    expect(window.scrollTo).not.toHaveBeenCalled()
    await travel(-1)
    expect(window.scrollTo).toHaveBeenLastCalledWith({ left: 0, top: 700, behavior: 'instant' })
    expect(document.activeElement).toBe(link)
  })

  it('stands where people have followed a link to a section, also if they come from another page', async () => {
    await openApp('/kb')
    vi.stubGlobal('scrollY', 700)
    await followLinkToSection(find('main a[href="#themen"]'))
    await followLink(find('main a[href="/kb/recht"]'))
    await travel(-2)
    expect(window.scrollTo).toHaveBeenLastCalledWith({ left: 0, top: 700, behavior: 'instant' })
    expect(document.activeElement).toBe(find('main a[href="#themen"]'))
  })

  it('stands where it was also after „Vorwärts“ to one of its sections', async () => {
    await openApp('/kb')
    await followLinkToSection(find('main a[href="#themen"]'))
    await travel(-1)
    await travel(1)
    expect(window.scrollTo).toHaveBeenLastCalledWith({ left: 0, top: 2000, behavior: 'instant' })
    expect(document.activeElement?.textContent).toBe('Themen')
  })

  it('stands at the section when people follow the same link once more', async () => {
    await openApp('/kb')
    await followLinkToSection(find('main a[href="#themen"]'))
    await followLink(find('main a[href="/kb/recht"]'))
    await travel(-2)
    vi.mocked(window.scrollTo).mockClear()
    await followLinkToSection(find('main a[href="#themen"]'))
    await waitForDrawing()
    expect(window.scrollTo).not.toHaveBeenCalled()
  })

  it('has the focus on the first heading in the window if the link is not there', async () => {
    await openApp('/kb')
    await followLink(find('main a[href="/kontakt"]'))
    await travel(-1)
    expect(document.activeElement?.textContent).toBe('Themen')
  })

  it('has the focus on the first other text in the window if there is no heading either', async () => {
    const router = await openApp('/satzung')
    await router.push('/')
    await waitForDrawing()
    await travel(-1)
    expect(document.activeElement?.textContent).toBe('Paragraf 2')
  })

  it('has the focus on a heading if nobody has followed a link there', async () => {
    const router = await openApp('/')
    find('nav a[href="/kb"]').dataset.top = '100'
    await followLink(find('nav a[href="/kb"]'))
    await travel(-1)
    expect(document.activeElement).toBe(find('nav a[href="/kb"]'))
    await travel(1)
    expect(router.currentRoute.value.path).toBe('/kb')
    expect(document.activeElement?.textContent).toBe('Themen')
  })

  it('has the section of its Tabs open that people have chosen, with the focus on the link in it', async () => {
    await openApp('/anleitung')
    await followLink(find('#android-tab'))
    await followLink(find('#android a'))
    await travel(-1)
    expect(find('#mac').hasAttribute('hidden')).toBe(true)
    expect(document.activeElement).toBe(find('#android a'))
  })

  it('stands where people have left it, and not where they have chosen one of its Tabs', async () => {
    const router = await openApp('/anleitung')
    vi.stubGlobal('scrollY', 700)
    await followLink(find('#android-tab'))
    vi.stubGlobal('scrollY', 900)
    await router.push('/')
    await waitForDrawing()
    await travel(-1)
    expect(window.scrollTo).toHaveBeenLastCalledWith({ left: 0, top: 900, behavior: 'instant' })
  })

  it('is left alone when the app opens it once more, such as to show new data', async () => {
    const router = await openApp('/kb')
    await followLink(find('main a[href="/kb/recht"]'))
    await travel(-1)
    find('nav a[href="/fragen"]').focus()
    vi.mocked(window.scrollTo).mockClear()
    await router.replace({ path: '/kb', force: true })
    await waitForDrawing()
    expect(window.scrollTo).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(find('nav a[href="/fragen"]'))
  })

  it('has the focus on a heading at the place to which the router scrolls, if the app was loaded anew in between', async () => {
    window.history.replaceState({ position: 3 }, '', '/kb')
    window.history.pushState(null, '', '/')
    await openApp('/', { position: 4 })
    await arrive(() => window.history.back())
    find('h1').dataset.top = '100'
    await waitForDrawing()
    expect(document.activeElement?.textContent).toBe('Wissen')
    expect(window.scrollTo).not.toHaveBeenCalled()
  })
})

describe('the groups of a navigation', () => {
  it('are closed in a menu when a new page opens, except for that of the page', async () => {
    await openApp('/kb', undefined, FRAME_WITH_GROUPS)
    await clickTitle(findGroup('Hilfe'))
    expect(listOpenGroups()).toEqual(['Wissen', 'Hilfe'])
    await followLink(find('a[href="/satzung"]'))
    expect(listOpenGroups()).toEqual(['Verein'])
  })

  it('stay open where a menu shows them anyway, such as in a column beside the text', async () => {
    await openApp('/kb', undefined, FRAME_WITH_GROUPS)
    find('details').toggleAttribute('data-has-room', true)
    await clickTitle(findGroup('Hilfe'))
    await followLink(find('a[href="/satzung"]'))
    expect(listOpenGroups()).toEqual(['Wissen', 'Hilfe', 'Verein'])
  })

  it('stay open in a navigation without a menu', async () => {
    await openApp('/kb', undefined, FRAME_WITH_GROUPS.replace('menu-title="Kapitel"', ''))
    await followLink(find('a[href="/satzung"]'))
    expect(listOpenGroups()).toEqual(['Wissen', 'Verein'])
  })

  it('are left to the app that has a model for them', async () => {
    const isOpen = ref(true)
    const model = 'title="Hilfe" v-model:open="isOpen"'
    const frame = FRAME_WITH_GROUPS.replace('title="Hilfe"', model)
    await openApp('/kb', undefined, frame, { isOpen })
    await followLink(find('a[href="/satzung"]'))
    expect(listOpenGroups()).toEqual(['Hilfe', 'Verein'])
    expect(isOpen.value).toBe(true)
  })

  it('are open and closed again as people have left them when they come back', async () => {
    await openApp('/kb', undefined, FRAME_WITH_GROUPS)
    await clickTitle(findGroup('Wissen'))
    await clickTitle(findGroup('Hilfe'))
    await followLink(find('a[href="/fragen"]'))
    expect(listOpenGroups()).toEqual(['Hilfe'])
    await clickTitle(findGroup('Verein'))
    await followLink(find('a[href="/satzung"]'))
    expect(listOpenGroups()).toEqual(['Verein'])
    await travel(-1)
    expect(listOpenGroups()).toEqual(['Hilfe', 'Verein'])
    await travel(-1)
    expect(listOpenGroups()).toEqual(['Hilfe'])
    await travel(2)
    expect(listOpenGroups()).toEqual(['Verein'])
  })

  it('are open and closed as on a new page if nobody knows how people have left them', async () => {
    window.history.replaceState({ position: 3 }, '', '/kb')
    window.history.pushState(null, '', '/fragen')
    await openApp('/fragen', { position: 4 }, FRAME_WITH_GROUPS)
    await clickTitle(findGroup('Verein'))
    await arrive(() => window.history.back())
    await waitForDrawing()
    expect(listOpenGroups()).toEqual(['Wissen'])
  })
})

describe('a double click on a link', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout'] })
  })

  /**
   * Clicks for a second time after the first click has opened the page „Wissen“.
   *
   * @param position - How the CSS of the app places the navigation.
   * @param isUnderPointer - Whether the pointer lies on the navigation.
   * @returns Path of the page that people see then.
   */
  async function clickTwice(position: string, isUnderPointer = true): Promise<string> {
    const router = await openApp(
      '/',
      undefined,
      FRAME.replace('label=', `style="position: ${position}" label=`),
    )
    const { matches } = Element.prototype
    vi.spyOn(Element.prototype, 'matches').mockImplementation(function (this: Element, selector) {
      return selector === ':hover' ? isUnderPointer : matches.call(this, selector)
    })
    find('nav a[href="/kb"]').click()
    await flushPromises()
    const click = { bubbles: true, cancelable: true, detail: 2 }
    find('nav a[href="/fragen"]').dispatchEvent(new MouseEvent('click', click))
    await flushPromises()
    return router.currentRoute.value.path
  }

  it('counts once beside the text, because the column stands lower on the new page', async () => {
    expect(await clickTwice('sticky')).toBe('/kb')
  })

  it.each([
    ['a navigation above the text', 'static', true],
    ['a column in which the pointer does not lie', 'sticky', false],
  ])('leaves every other click alone: %s', async (_, position, isUnderPointer) => {
    expect(await clickTwice(position, isUnderPointer)).toBe('/fragen')
  })
})
