/**
 * Checks the frame of an app: its HTML, as the manual prescribes it, in every variant, and what it leaves out where there
 * are no areas, no account or nothing to shrink.
 *
 * @module
 */
import type { VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick, ref } from 'vue'
import { canonicalize } from '../../__tests__/examples.ts'
import { readSample } from '../../__tests__/manual.ts'
import { listMarks, openPage, readHtml, simplify } from '../../__tests__/page-links.ts'
import { openRouter } from '../../__tests__/routers.ts'
import { openServerPage } from '../../__tests__/server-pages.ts'
import { expectWarning } from '../../__tests__/warnings.ts'

/**
 * Files of the signet, as the manual names them.
 */
const LOGO = { light: '/brand/logo/logo_light.svg', dark: '/brand/logo/logo_dark.svg' }

/**
 * Organisation in which people work.
 */
const TENANT = { name: 'Bücherei Musterstadt', changeTo: '/pruefbuch/organisationen' }

/**
 * Who is signed in.
 */
const ACCOUNT = {
  name: 'Kim Beispiel',
  to: '/pruefbuch/konto',
  signOutAction: '/pruefbuch/abmelden',
}

/**
 * Areas of the app in the manual.
 */
const AREAS = `
  <DbfAppArea to="/pruefbuch/buecherei" icon="overview">Übersicht</DbfAppArea>
  <DbfAppArea to="/pruefbuch/buecherei/pruefungen" icon="inspection">Prüfungen</DbfAppArea>
  <DbfAppArea to="/pruefbuch/buecherei/maengel" icon="defect">
    Mängel<DbfBadgeCount :count="12" hidden-text="offen" />
  </DbfAppArea>
  <DbfAppArea to="/pruefbuch/buecherei/berichte" icon="report">Berichte</DbfAppArea>
  <DbfAppArea to="/pruefbuch/buecherei/vorlagen" icon="template">Vorlagen</DbfAppArea>
  <DbfAppArea to="/pruefbuch/buecherei/einstellungen" icon="settings">Einstellungen</DbfAppArea>`

/**
 * Links at the end of every page.
 */
const FOOTER = `
  <template #footer>
    <DbfNavigationLink to="/pruefbuch/hilfe">Hilfe</DbfNavigationLink>
    <DbfNavigationLink to="/pruefbuch/barrierefreiheit">Barrierefreiheit</DbfNavigationLink>
    <DbfNavigationLink to="/pruefbuch/impressum">Impressum</DbfNavigationLink>
    <DbfNavigationLink to="/pruefbuch/datenschutz">Datenschutz</DbfNavigationLink>
  </template>`

/**
 * Writes the template of an app.
 *
 * @param attributes - Attributes of its frame beside name and signet.
 * @param areas - Its areas; none if it is empty.
 * @returns The template.
 */
function writeApp(attributes = ':tenant="TENANT" :account="ACCOUNT"', areas = AREAS): string {
  return `
    <DbfAppFrame name="Prüfbuch" to="/pruefbuch/buecherei" :logo="LOGO" ${attributes}>
      ${areas && `<template #areas>${areas}</template>`}
      <h1>Prüfungen</h1>
      ${FOOTER}
    </DbfAppFrame>`
}

/**
 * Opens a page of the app.
 *
 * @param template - Template of the app.
 * @param address - Address of the page.
 * @param state - Values and functions that the template uses beside those of every app.
 * @returns The mounted page.
 */
function openApp(
  template = writeApp(),
  address = '/pruefbuch/buecherei/pruefungen',
  state: Record<string, unknown> = {},
): Promise<VueWrapper> {
  return openPage(address, template, { LOGO, TENANT, ACCOUNT, ...state })
}

/**
 * Lists the parts of an element.
 *
 * @param page - Mounted page.
 * @param selector - Selector of the element.
 * @returns The classes of each part.
 */
function listParts(page: VueWrapper, selector: string): string[] {
  return [...page.get(selector).element.children].map(({ className }) => className)
}

describe('DbfAppFrame', () => {
  afterEach(() => localStorage.clear())

  it('has header, areas and last row as in the manual', async () => {
    const page = await openApp()
    expect(simplify(page.get('.app-header').html({ raw: true }))).toBe(
      simplify(readSample('app-header')),
    )
    expect(simplify(page.get('.app-footer').html({ raw: true }))).toBe(
      simplify(readSample('app-footer')),
    )
  })

  it('leads past the header to the content, with breadcrumbs above it on deeper pages', async () => {
    const page = await openApp(`
      <DbfAppFrame name="Prüfbuch" to="/" :logo="LOGO" id="app">
        <template #breadcrumbs>
          <DbfBreadcrumbs :steps="[{ text: 'Übersicht', to: '/' }]" current-page="Website" />
        </template>
        <h1>Website</h1>
        ${FOOTER}
      </DbfAppFrame>`)
    page.get('.app-header').element.remove()
    page.get('.app-footer').element.remove()
    expect(readHtml(page)).toBe(
      canonicalize(`
        <a class="skip-link" href="#inhalt">Zum Inhalt springen</a>
        <div class="app-frame" id="app">
          <nav class="breadcrumbs" aria-label="Du bist hier">
            <ol class="breadcrumbs-list">
              <li><a href="/">Übersicht</a></li>
              <li><span aria-current="page">Website</span></li>
            </ol>
          </nav>
          <main class="app-content" id="inhalt" tabindex="-1"><h1>Website</h1></main>
        </div>`),
    )
  })

  it.each([
    ['plain', 'app-frame'],
    ['emphasis', 'app-frame app-frame-emphasis'],
    ['emphasis-plain-column', 'app-frame app-frame-emphasis app-frame-plain-column'],
  ])('looks different without other HTML: %s', async (variant, classes) => {
    const page = await openApp(writeApp(`variant="${variant}" :tenant="TENANT" :account="ACCOUNT"`))
    expect(page.get('.app-frame').attributes('class')).toBe(classes)
    expect(simplify(page.get('.app-header').html({ raw: true }))).toBe(
      simplify(readSample('app-header')),
    )
  })

  it('has everything in one column: account and colors stand only at its end', async () => {
    const page = await openApp(writeApp('variant="one-column" :tenant="TENANT" :account="ACCOUNT"'))
    expect(page.get('.app-frame').classes()).toContain('app-frame-in-one-column')
    expect(listParts(page, '.app-bar')).toEqual(['app-name', 'app-tenant'])
    expect(listParts(page, '.app-areas')).toEqual(['navigation-menu'])
    expect(listParts(page, '.app-menu-end')).toEqual(['navigation-list app-account', 'appearance'])
    expect(canonicalize(page.get('.app-menu-end .contrast-switch').html({ raw: true }))).toBe(
      canonicalize(`
        <label class="toggle-button contrast-switch" data-has-script="">
          <input class="toggle-button-control" type="checkbox">
          <span class="icon icon-contrast" aria-hidden="true"></span>
          <span>Mehr Kontrast</span>
        </label>`),
    )
  })

  it('has the header of a website in a small app, and its areas have no symbols', async () => {
    const page = await openApp(
      `<DbfAppFrame variant="small" name="Leihregal" to="/leihregal" :logo="LOGO"
        :tenant="{ name: 'Bücherei Musterstadt' }"
        :account="{ name: 'Kim Beispiel', to: '/leihregal/konto', signOutAction: '/leihregal/abmelden' }">
        <template #areas>
          <DbfAppArea to="/leihregal" icon="overview">Ausleihen</DbfAppArea>
          <DbfAppArea to="/leihregal/geraete" icon="template">Geräte</DbfAppArea>
          <DbfAppArea to="/leihregal/ausweise" icon="inspection">Ausweise</DbfAppArea>
          <DbfAppArea to="/leihregal/berichte" icon="report">Berichte</DbfAppArea>
          <DbfAppArea to="/leihregal/einstellungen" icon="settings">Einstellungen</DbfAppArea>
        </template>
        <h1>Ausleihen</h1>
        ${FOOTER}
      </DbfAppFrame>`,
      '/leihregal',
    )
    expect(page.get('.app-frame').attributes('class')).toBe('app-frame')
    expect(simplify(page.get('.header').html({ raw: true }))).toBe(
      simplify(readSample('app-small-header')),
    )
  })

  it('keeps everything in view in a small app without areas', async () => {
    const page = await openApp(writeApp('variant="small" :account="ACCOUNT"', ''))
    expect(page.find('details, .header-also-in-menu, .header-areas').exists()).toBe(false)
    expect(listParts(page, '.header-strip')).toEqual(['navigation', 'appearance'])
  })

  it('shows the organisation at the top of the column, whose names then always stay', async () => {
    const page = await openApp(writeApp(':tenant="TENANT" tenant-in-column :account="ACCOUNT"'))
    expect(listParts(page, '.app-bar')).toEqual(['app-name', 'navigation', 'appearance'])
    expect(listParts(page, '.app-areas')).toEqual(['app-tenant', 'navigation-menu'])
  })

  it('calls it what people call it, and needs no way to another one', async () => {
    const page = await openApp(writeApp(":tenant=\"{ name: 'Umbau', label: 'Projekt' }\""))
    expect(page.get('.app-tenant').text()).toBe('Projekt:Umbau')
    expect(page.find('.app-tenant a').exists()).toBe(false)
  })

  it('has only account and colors under the menu on a page without areas', async () => {
    const page = await openApp(writeApp(':account="ACCOUNT"', ''), '/pruefbuch/konto')
    expect(listParts(page, '.app-bar')).toEqual(['app-name', 'navigation', 'appearance'])
    expect(page.get('.app-areas').attributes('aria-label')).toBe('Konto')
    expect(listParts(page, '.app-areas')).toEqual(['navigation-menu'])
    expect(listParts(page, '.app-areas > details')).toEqual([
      'navigation-menu-title',
      'app-menu-end',
    ])
    expect(listMarks(page.get('.app-header').element)).toEqual(
      Array(2).fill('Kim Beispiel, mein Konto: page'),
    )
  })

  it('keeps account and colors in view if nothing else can stand in the column', async () => {
    const page = await openApp(writeApp('variant="one-column" :account="ACCOUNT"', ''))
    expect(listParts(page, '.app-bar')).toEqual(['app-name', 'navigation', 'appearance'])
  })

  it('has no menu before people have signed in', async () => {
    const page = await openApp(writeApp(':tenant="TENANT" tenant-in-column', ''))
    expect(listParts(page, '.app-header')).toEqual(['app-bar'])
    expect(listParts(page, '.app-bar')).toEqual(['app-name', 'app-tenant', 'appearance'])
  })

  it('needs no account for its areas', async () => {
    const page = await openApp(writeApp(':tenant="TENANT"'))
    expect(listParts(page, '.app-bar')).toEqual(['app-name', 'app-tenant', 'appearance'])
    expect(listParts(page, '.app-menu-end')).toEqual(['appearance'])
  })

  it('says behind its name that nothing can happen in a test environment', async () => {
    const page = await openApp(writeApp('test-environment'))
    expect(simplify(page.get('.app-name').html({ raw: true }))).toBe(
      simplify(readSample('app-test-name')),
    )
  })

  it('names another owner at the end of the page', async () => {
    const page = await openApp(writeApp('owner="Beispielverein"'))
    expect(page.get('.app-footer > p').text()).toBe('Beispielverein')
  })

  it.each([
    ['/pruefbuch/buecherei', ['Übersicht: page']],
    ['/pruefbuch/buecherei/pruefungen/website', ['Prüfungen: true']],
    ['/pruefbuch/buecherei/neu', []],
    ['/pruefbuch/hilfe/passwort', ['Hilfe: true']],
  ])('marks the area of the page, but never the overview as one: %s', async (address, marks) => {
    const router = await openRouter(address)
    const { container, start } = await openServerPage(writeApp(), { LOGO, TENANT, ACCOUNT }, [
      router,
    ])
    const navigations = [...container.querySelectorAll('nav')]
    expect(navigations.flatMap(listMarks)).toEqual(marks)
    start()
    await nextTick()
    expect(navigations.flatMap(listMarks)).toEqual(marks)
  })

  it('tells that people want to sign out, and the app may do it without leaving the page', async () => {
    const signOut = vi.fn<() => void>()
    const page = await openApp(
      writeApp(':account="ACCOUNT" @sign-out.prevent="signOut"'),
      undefined,
      { signOut },
    )
    for (const form of page.findAll('form')) {
      const sending = new Event('submit', { cancelable: true })
      form.element.dispatchEvent(sending)
      expect(sending.defaultPrevented).toBe(true)
    }
    expect(signOut).toHaveBeenCalledTimes(2)
  })

  describe('the column', () => {
    it.each([
      [
        'with groups',
        `<li><DbfNavigationGroup title="Verwaltung">${AREAS}</DbfNavigationGroup></li>`,
      ],
      ['with one more group', `${AREAS}<li><DbfNavigationGroup title="Verwaltung" /></li>`],
    ])('always shows the names %s, whose titles have no symbols', async (_, areas) => {
      const page = await openApp(writeApp(':tenant="TENANT"', areas))
      expect(page.find('.app-column-button').exists()).toBe(false)
    })

    it('can be shrunk again as soon as it holds a plain list', async () => {
      const hasGroup = ref(true)
      const areas = `${AREAS}<li v-if="hasGroup"><DbfNavigationGroup title="Verwaltung" /></li>`
      const page = await openApp(writeApp('', areas), undefined, { hasGroup })
      hasGroup.value = false
      await nextTick()
      expect(page.find('.app-column-button').exists()).toBe(true)
    })

    it('shrinks to symbols and gets its names back, also without a script in the head', async () => {
      const page = await openApp()
      const { dataset } = document.documentElement
      expect(dataset.dbfAppColumn).toBe('names')
      await page.get('.app-column-button').trigger('click')
      expect(dataset.dbfAppColumn).toBe('symbols')
      page.unmount()
      expect(dataset).not.toHaveProperty('dbfAppColumn')
    })

    it('comes from the server with the names and with its button', async () => {
      const { container } = await openServerPage(writeApp(), { LOGO, TENANT, ACCOUNT })
      expect(container.querySelector('.app-column-button')).not.toBeNull()
      expect(document.documentElement.dataset).not.toHaveProperty('dbfAppColumn')
    })
  })

  describe('warns', () => {
    it('without a link at the end of the page', async () => {
      await openApp('<DbfAppFrame name="Prüfbuch" to="/" :logo="LOGO"><h1>Start</h1></DbfAppFrame>')
      expectWarning('The slot `footer` needs links')
    })

    it('about more areas than a small app has room for', async () => {
      await openApp(writeApp('variant="small"'))
      expectWarning('A small app has room for five areas')
    })

    it('about an area in the column without a symbol', async () => {
      await openApp(writeApp('', '<DbfNavigationLink to="/berichte">Berichte</DbfNavigationLink>'))
      expectWarning('needs a symbol')
    })
  })
})
