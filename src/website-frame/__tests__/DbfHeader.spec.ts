/**
 * Checks the header of a website: its HTML, as the manual prescribes it, with and without „Menü“, and what it leaves out.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { nextTick, ref } from 'vue'
import { canonicalize } from '../../__tests__/examples.ts'
import { readSample } from '../../__tests__/manual.ts'
import { listMarks, openPage, readHtml, simplify } from '../../__tests__/page-links.ts'
import { openRouter } from '../../__tests__/routers.ts'
import { openServerPage } from '../../__tests__/server-pages.ts'
import { expectWarning } from '../../__tests__/warnings.ts'

/**
 * Files of the logo, as the manual names them.
 */
const LOGO = {
  light: '/brand/logo/logo-wordmark_light.svg',
  dark: '/brand/logo/logo-wordmark_dark.svg',
}

/**
 * Header with everything that a website may have.
 */
const WHOLE_HEADER = `
  <DbfHeader :logo="LOGO" menu-title="Menü">
    <template #languages>
      <DbfNavigationLink to="/leichte-sprache">Leichte Sprache</DbfNavigationLink>
      <DbfNavigationLink to="/gebaerdensprache">Gebärdensprache</DbfNavigationLink>
    </template>
    <template #tools>
      <DbfNavigationLink to="/suche">Suche</DbfNavigationLink>
      <DbfNavigationLink to="/mitgliederbereich" sign-in-required>Mitgliederbereich</DbfNavigationLink>
    </template>
    <DbfNavigationLink to="/verein">Der Verein</DbfNavigationLink>
    <DbfNavigationLink to="/beitraege">Beiträge</DbfNavigationLink>
    <DbfNavigationLink to="/projekte">Projekte</DbfNavigationLink>
    <DbfNavigationLink to="/termine">Termine</DbfNavigationLink>
    <li><DbfCallToAction to="/mitglied-werden">Mitglied werden</DbfCallToAction></li>
  </DbfHeader>`

describe('DbfHeader', () => {
  it('is the one in the manual, with everything that a website may have', async () => {
    const page = await openPage('/termine', WHOLE_HEADER, { LOGO })
    expect(simplify(page.html({ raw: true }))).toBe(simplify(readSample('header')))
  })

  it('shows up to four entries without a menu, and then keeps everything in the strip', async () => {
    const page = await openPage(
      '/verein',
      `<DbfHeader :logo="LOGO" name="Beispielverein">
        <template #tools><DbfNavigationLink to="/suche">Suche</DbfNavigationLink></template>
        <DbfNavigationLink to="/verein">Der Verein</DbfNavigationLink>
      </DbfHeader>`,
      { LOGO },
    )
    expect(page.find('details, .header-menu-end, .header-also-in-menu').exists()).toBe(false)
    expect(page.findAll('.appearance')).toHaveLength(1)
    expect(page.findAll('.header-logo img').map((image) => image.attributes('alt'))).toEqual(
      Array(2).fill('Beispielverein – Startseite'),
    )
    page.get('.appearance').element.remove()
    page.get('.header-logo').element.remove()
    expect(readHtml(page)).toBe(
      canonicalize(`
        <header class="header">
          <div class="header-content">
            <div class="header-strip">
              <nav class="navigation navigation-row navigation-secondary" aria-label="Sprachen und Suche">
                <ul class="navigation-list"><li><a href="/suche">Suche</a></li></ul>
              </nav>
            </div>
            <div class="header-bar">
              <nav class="navigation header-areas" aria-label="Bereiche">
                <ul class="navigation-list">
                  <li><a href="/verein" aria-current="page">Der Verein</a></li>
                </ul>
              </nav>
            </div>
          </div>
        </header>`),
    )
  })

  it('has no navigation in the strip and no list at the end of the menu without such links', async () => {
    const page = await openPage(
      '/',
      `<DbfHeader :logo="LOGO" menu-title="Menü">
        <DbfNavigationLink to="/verein">Der Verein</DbfNavigationLink>
      </DbfHeader>`,
      { LOGO },
    )
    expect(page.findAll('nav').map((nav) => nav.attributes('aria-label'))).toEqual(['Bereiche'])
    expect(page.find('.header-menu-end > ul').exists()).toBe(false)
    expect(page.get('.header-strip > .appearance').classes()).toContain('header-also-in-menu')
  })

  it.each(['', 'menu-title="Menü"'])(
    'has only the button for more contrast on a website without dark mode: %s',
    async (menu) => {
      const page = await openPage(
        '/',
        `<DbfHeader :logo="LOGO" ${menu} hide-color-scheme-switch>
          <DbfNavigationLink to="/verein">Der Verein</DbfNavigationLink>
        </DbfHeader>`,
        { LOGO },
      )
      expect(page.find('.color-scheme-switch').exists()).toBe(false)
      expect(page.findAll('.appearance > .contrast-switch')).toHaveLength(menu ? 2 : 1)
    },
  )

  it('marks the area in which a page lies, and the tools at both places, already on the server', async () => {
    for (const [address, marks] of [
      ['/termine/offenes-treffen', ['Termine: true']],
      ['/suche', ['Suche: page', 'Suche: page']],
    ] as const) {
      const router = await openRouter(address)
      const { container, start } = await openServerPage(WHOLE_HEADER, { LOGO }, [router])
      expect(listMarks(container)).toEqual(marks)
      start()
      await nextTick()
      expect(listMarks(container)).toEqual(marks)
    }
  })

  it('leaves out the call to action on the page to which it leads', async () => {
    const router = await openRouter('/mitglied-werden')
    const { container, start } = await openServerPage(WHOLE_HEADER, { LOGO }, [router])
    const listAreas = (): (string | null)[] =>
      [...container.querySelectorAll('.navigation-menu > .navigation-list > li')].map(
        (entry) => entry.textContent,
      )
    const areas = ['Der Verein', 'Beiträge', 'Projekte', 'Termine']
    expect(listAreas()).toEqual(areas)
    start()
    await nextTick()
    expect(listAreas()).toEqual(areas)
    await router.push('/mitglied-werden/danke')
    expect(listAreas()).toEqual([...areas, 'Mitglied werden'])
  })

  it('keeps every other entry of its own, and follows the app', async () => {
    const hasShop = ref(false)
    const page = await openPage(
      '/shop',
      `<DbfHeader :logo="LOGO">
        <DbfNavigationLink to="/verein">Der Verein</DbfNavigationLink>
        <li v-if="hasShop"><DbfLink to="/shop">Shop</DbfLink></li>
      </DbfHeader>`,
      { LOGO, hasShop },
    )
    expect(page.findAll('.header-areas li')).toHaveLength(1)
    hasShop.value = true
    await nextTick()
    expect(page.findAll('.header-areas li').map((entry) => entry.text())).toEqual([
      'Der Verein',
      'Shop',
    ])
  })

  it('warns about more than four entries without a menu', async () => {
    await openPage(
      '/',
      `<DbfHeader :logo="LOGO">
        <DbfNavigationLink v-for="area in 5" :key="area" :to="'/' + area">{{ area }}</DbfNavigationLink>
      </DbfHeader>`,
      { LOGO },
    )
    expectWarning('needs a `menuTitle`')
  })
})
