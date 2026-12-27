/**
 * Checks the navigation with its lists, groups and links: their HTML, as the manual prescribes it, the
 * marked entry, and the warnings for developers.
 *
 * @module
 */
import { flushPromises, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, ref } from 'vue'
import { canonicalize, mountExample } from '../../__tests__/examples.ts'
import { openRouter } from '../../__tests__/routers.ts'
import { openServerPage } from '../../__tests__/server-pages.ts'
import { expectWarning } from '../../__tests__/warnings.ts'
import { listOpenGroups } from './groups.ts'

/**
 * Shows a navigation in an app without a router.
 *
 * @param address - Address of the page.
 * @param template - Template of the navigation.
 * @param state - Values and functions that the template uses.
 * @returns The mounted navigation.
 */
async function openPage(
  address: string,
  template: string,
  state?: Record<string, unknown>,
): Promise<VueWrapper> {
  window.history.replaceState(null, '', address)
  const page = mountExample(template, state)
  await flushPromises()
  return page
}

/**
 * Reads the HTML of a page in canonical form, without what every link says about the text behind it.
 *
 * @param page - Mounted page.
 * @returns The HTML.
 */
function readHtml(page: VueWrapper): string {
  return canonicalize(page.html({ raw: true })).replaceAll(' data-followed-by="space"', '')
}

/**
 * Lists the marked entries and titles inside an element.
 *
 * @param page - Element around the navigation.
 * @returns The words of each with its `aria-current`.
 */
function listMarks(page: Element): string[] {
  return [...page.querySelectorAll('[aria-current]')].map(
    (entry) => `${entry.textContent}: ${entry.getAttribute('aria-current')}`,
  )
}

describe('DbfNavigation', () => {
  afterEach(() => {
    window.history.replaceState(null, '', '/')
  })

  it('stands in a row under a menu', async () => {
    const page = await openPage(
      '/komponenten/navigation',
      `<DbfNavigation label="Bereiche" row menu-title="Menü">
        <DbfNavigationList>
          <DbfNavigationLink to="/marke/logo">Logo</DbfNavigationLink>
          <DbfNavigationLink to="/komponenten/">Komponenten</DbfNavigationLink>
        </DbfNavigationList>
      </DbfNavigation>`,
    )
    expect(readHtml(page)).toBe(
      canonicalize(`
        <nav class="navigation navigation-row" aria-label="Bereiche">
          <details class="navigation-menu">
            <summary class="navigation-menu-title">Menü</summary>
            <ul class="navigation-list">
              <li><a href="/marke/logo">Logo</a></li>
              <li><a href="/komponenten/" aria-current="true">Komponenten</a></li>
            </ul>
          </details>
        </nav>`),
    )
  })

  it('stands in a row without a menu, with a call to action at its end', async () => {
    const page = await openPage(
      '/komponenten/',
      `<DbfNavigation label="Bereiche" row>
        <DbfNavigationList>
          <DbfNavigationLink to="/komponenten/">Komponenten</DbfNavigationLink>
          <li><DbfCallToAction to="/marke/logo#die-dateien">Zu den Logo-Dateien</DbfCallToAction></li>
        </DbfNavigationList>
      </DbfNavigation>`,
    )
    expect(readHtml(page)).toBe(
      canonicalize(`
        <nav class="navigation navigation-row" aria-label="Bereiche">
          <ul class="navigation-list">
            <li><a href="/komponenten/" aria-current="page">Komponenten</a></li>
            <li><a class="call-to-action" href="/marke/logo#die-dateien"><span>Zu den Logo-Dateien</span></a></li>
          </ul>
        </nav>`),
    )
  })

  it('stands in a column with groups, of which that with the current page is open', async () => {
    const page = await openPage(
      '/komponenten/navigation',
      `<DbfNavigation label="Kapitel">
        <DbfNavigationGroup title="Marke">
          <DbfNavigationLink to="/marke/logo">Logo</DbfNavigationLink>
          <DbfNavigationLink to="/marke/farben">Farben</DbfNavigationLink>
        </DbfNavigationGroup>
        <DbfNavigationGroup title="Komponenten">
          <DbfNavigationLink to="/komponenten/">Alle Komponenten</DbfNavigationLink>
          <DbfNavigationLink to="/komponenten/navigation">Navigation</DbfNavigationLink>
        </DbfNavigationGroup>
      </DbfNavigation>`,
    )
    expect(readHtml(page)).toBe(
      canonicalize(`
        <nav class="navigation" aria-label="Kapitel">
          <details class="navigation-group">
            <summary class="navigation-group-title">Marke</summary>
            <ul class="navigation-list">
              <li><a href="/marke/logo">Logo</a></li>
              <li><a href="/marke/farben">Farben</a></li>
            </ul>
          </details>
          <details class="navigation-group" open>
            <summary class="navigation-group-title" aria-current="true">Komponenten</summary>
            <ul class="navigation-list">
              <li><a href="/komponenten/">Alle Komponenten</a></li>
              <li><a href="/komponenten/navigation" aria-current="page">Navigation</a></li>
            </ul>
          </details>
        </nav>`),
    )
  })

  it('stands in a column with links and groups, which screen readers count together', async () => {
    const page = await openPage(
      '/komponenten/navigation',
      `<DbfNavigation label="Kapitel">
        <DbfNavigationList>
          <DbfNavigationLink to="/">Startseite</DbfNavigationLink>
          <li>
            <DbfNavigationGroup title="Marke">
              <DbfNavigationLink to="/marke/logo">Logo</DbfNavigationLink>
              <DbfNavigationLink to="/marke/farben">Farben</DbfNavigationLink>
            </DbfNavigationGroup>
          </li>
        </DbfNavigationList>
      </DbfNavigation>`,
    )
    expect(readHtml(page)).toBe(
      canonicalize(`
        <nav class="navigation" aria-label="Kapitel">
          <ul class="navigation-list">
            <li><a href="/">Startseite</a></li>
            <li>
              <details class="navigation-group">
                <summary class="navigation-group-title">Marke</summary>
                <ul class="navigation-list">
                  <li><a href="/marke/logo">Logo</a></li>
                  <li><a href="/marke/farben">Farben</a></li>
                </ul>
              </details>
            </li>
          </ul>
        </nav>`),
    )
  })

  it.each([
    ['its menu', '<DbfNavigation label="Bereiche" row menu-title="Menü" />'],
    [
      'a group',
      '<DbfNavigation label="Kapitel"><DbfNavigationGroup title="Marke" /></DbfNavigation>',
    ],
  ])('opens or closes %s once while people hold the Enter key', async (_, template) => {
    const page = await openPage('/', template)
    const press = new KeyboardEvent('keydown', { key: 'Enter', repeat: true, cancelable: true })
    page.get('summary').element.dispatchEvent(press)
    expect(press.defaultPrevented).toBe(true)
  })

  it('stands in a column with titles, in small text, and with links one level below', async () => {
    const page = await openPage(
      '/marke/logo',
      `<DbfNavigation label="Kapitel" secondary>
        <DbfNavigationList title="Marke">
          <DbfNavigationLink to="/marke/logo">
            Logo
            <template #children>
              <DbfNavigationLink to="/marke/logo/varianten">Varianten</DbfNavigationLink>
            </template>
          </DbfNavigationLink>
        </DbfNavigationList>
        <DbfNavigationList title="Komponenten">
          <DbfNavigationLink to="/komponenten/link">Link</DbfNavigationLink>
        </DbfNavigationList>
      </DbfNavigation>`,
    )
    expect(readHtml(page)).toBe(
      canonicalize(`
        <nav class="navigation navigation-secondary" aria-label="Kapitel">
          <p class="navigation-title" id="marke">Marke</p>
          <ul class="navigation-list" aria-labelledby="marke">
            <li>
              <a href="/marke/logo" aria-current="page">Logo</a>
              <ul class="navigation-list">
                <li><a href="/marke/logo/varianten">Varianten</a></li>
              </ul>
            </li>
          </ul>
          <p class="navigation-title" id="komponenten">Komponenten</p>
          <ul class="navigation-list" aria-labelledby="komponenten">
            <li><a href="/komponenten/link">Link</a></li>
          </ul>
        </nav>`),
    )
  })

  it('says that people sign in before they reach a page', async () => {
    const page = await openPage(
      '/',
      `<DbfNavigation label="Bereiche">
        <DbfNavigationList>
          <DbfNavigationLink to="/intern" sign-in-required>Intern</DbfNavigationLink>
        </DbfNavigationList>
      </DbfNavigation>`,
    )
    expect(page.get('a').classes()).toEqual(['link-protected'])
    expect(page.get('a').text()).toBe('Intern (Anmeldung nötig)')
  })

  it('passes attributes on to the elements that they are about', async () => {
    const page = await openPage(
      '/',
      `<DbfNavigation label="Bereiche" id="bereiche">
        <DbfNavigationList title="Marke" id="marke" lang="en">
          <DbfNavigationLink to="/marke/logo" rel="nofollow">Logo</DbfNavigationLink>
        </DbfNavigationList>
        <DbfNavigationGroup title="Komponenten" id="komponenten">
          <DbfNavigationLink to="/komponenten/">Alle Komponenten</DbfNavigationLink>
        </DbfNavigationGroup>
      </DbfNavigation>`,
    )
    expect(page.get('nav').attributes('id')).toBe('bereiche')
    expect(page.get('ul').attributes()).toMatchObject({ id: 'marke', lang: 'en' })
    expect(page.get('p').attributes('id')).toBe(page.get('ul').attributes('aria-labelledby'))
    expect(page.get('a').attributes('rel')).toBe('nofollow')
    expect(page.get('li').attributes()).toEqual({})
    expect(page.get('details').attributes('id')).toBe('komponenten')
  })

  describe('marks', () => {
    /**
     * Navigation with areas that lie in one another.
     */
    const AREAS = `
      <DbfNavigation label="Bereiche">
        <DbfNavigationList>
          <DbfNavigationLink to="/">Start</DbfNavigationLink>
          <DbfNavigationLink to="/kb">Wissen</DbfNavigationLink>
          <DbfNavigationLink to="/kb/recht">Recht</DbfNavigationLink>
          <DbfNavigationLink to="/kontakt" :current="contact">Kontakt</DbfNavigationLink>
        </DbfNavigationList>
      </DbfNavigation>`

    it.each([
      ['/', ['Start: page']],
      ['/kb', ['Wissen: page']],
      ['/kb/overlays', ['Wissen: true']],
      ['/kb/recht/bfsg', ['Recht: true']],
      ['/impressum', []],
    ])('at most one entry, the most exact one, on the page %s', async (address, marks) => {
      const page = await openPage(address, AREAS, { contact: undefined })
      expect(listMarks(page.element.parentElement!)).toEqual(marks)
    })

    it.each([
      ['page', 'page'],
      ['area', 'true'],
      ['section', 'location'],
    ])('the entry that the app calls the current %s, and no other', async (contact, mark) => {
      const page = await openPage('/kb', AREAS, { contact })
      expect(listMarks(page.element.parentElement!)).toEqual([`Kontakt: ${mark}`])
    })

    it('never an entry with the mark `none`', async () => {
      const page = await openPage('/kontakt', AREAS, { contact: 'none' })
      expect(listMarks(page.element.parentElement!)).toEqual([])
    })

    it('only the first of several entries that lead to the same page', async () => {
      const page = await openPage(
        '/kontakt',
        `<DbfNavigation label="Kapitel">
          <DbfNavigationGroup title="Verein">
            <DbfNavigationLink to="/kontakt">
              Kontakt
              <template #children>
                <DbfNavigationLink to="/kontakt">Alle Adressen</DbfNavigationLink>
              </template>
            </DbfNavigationLink>
          </DbfNavigationGroup>
          <DbfNavigationGroup title="Mitmachen">
            <DbfNavigationLink to="/kontakt">Schreib uns</DbfNavigationLink>
          </DbfNavigationGroup>
        </DbfNavigation>`,
      )
      expect(listMarks(page.element.parentElement!)).toEqual(['Verein: true', 'Kontakt: page'])
    })

    it('the entry of the new page as soon as the router has opened it', async () => {
      const router = await openRouter('/kb/recht')
      const page = mountExample(AREAS, { contact: undefined }, [router])
      await flushPromises()
      expect(listMarks(page.element.parentElement!)).toEqual(['Recht: page'])
      await router.push('/kb')
      expect(listMarks(page.element.parentElement!)).toEqual(['Wissen: page'])
    })

    it('entries that come and go while the page is open', async () => {
      const topics = ref(['recht'])
      const page = await openPage(
        '/kb/recht/bfsg',
        `<DbfNavigation label="Wissen">
          <DbfNavigationList>
            <DbfNavigationLink to="/kb">Alles</DbfNavigationLink>
            <DbfNavigationLink v-for="topic in topics" :key="topic" :to="'/kb/' + topic">
              {{ topic }}
            </DbfNavigationLink>
          </DbfNavigationList>
        </DbfNavigation>`,
        { topics },
      )
      expect(listMarks(page.element.parentElement!)).toEqual(['recht: true'])
      topics.value = []
      await flushPromises()
      expect(listMarks(page.element.parentElement!)).toEqual(['Alles: true'])
      topics.value = ['technik', 'recht']
      await flushPromises()
      expect(listMarks(page.element.parentElement!)).toEqual(['recht: true'])
    })

    it('entries inside components of the app, too', async () => {
      const Chapter = defineComponent({
        props: { chapter: { type: String, required: true } },
        template: `
          <DbfNavigationGroup :title="chapter">
            <DbfNavigationLink :to="'/' + chapter + '/'">Alles</DbfNavigationLink>
            <DbfNavigationLink :to="'/' + chapter + '/recht'">Recht</DbfNavigationLink>
          </DbfNavigationGroup>`,
      })
      const page = await openPage(
        '/kb/recht/bfsg',
        `<DbfNavigation label="Kapitel">
          <component :is="Chapter" v-for="chapter in ['marke', 'kb']" :key="chapter" :chapter />
        </DbfNavigation>`,
        { Chapter },
      )
      expect(listMarks(page.element.parentElement!)).toEqual(['kb: true', 'Recht: true'])
      expect(page.findAll('details').map(({ element }) => element.open)).toEqual([false, true])
    })
  })

  describe('from the server', () => {
    /**
     * Navigation of an area with groups, whose entries come from loops and conditions.
     */
    const CHAPTERS = `
      <DbfNavigation label="Kapitel" menu-title="Kapitel">
        <DbfNavigationList title="Verein">
          <DbfNavigationLink to="/verein">
            Über uns
            <template #children>
              <DbfNavigationLink v-if="true" to="/verein/satzung">Satzung</DbfNavigationLink>
            </template>
          </DbfNavigationLink>
        </DbfNavigationList>
        <DbfNavigationGroup v-for="area in ['marke', 'kb']" :key="area" :title="area">
          <DbfNavigationLink :to="'/' + area">Alles</DbfNavigationLink>
          <DbfNavigationLink :to="'/' + area + '/recht'">Recht</DbfNavigationLink>
        </DbfNavigationGroup>
      </DbfNavigation>`

    it('comes with one mark also if links stand beside the groups in one list', async () => {
      const router = await openRouter('/kb/recht')
      const { container } = await openServerPage(
        `<DbfNavigation label="Kapitel">
          <DbfNavigationList>
            <DbfNavigationLink to="/kb">Alles</DbfNavigationLink>
            <li v-for="area in ['marke', 'kb']" :key="area">
              <DbfNavigationGroup :title="area">
                <DbfNavigationLink :to="'/' + area + '/recht'">Recht</DbfNavigationLink>
              </DbfNavigationGroup>
            </li>
          </DbfNavigationList>
        </DbfNavigation>`,
        {},
        [router],
      )
      expect(listMarks(container)).toEqual(['kb: true', 'Recht: page'])
      expect(listOpenGroups(container)).toEqual(['kb'])
    })

    it.each([
      ['/kb/recht/bfsg', ['kb: true', 'Recht: true'], [false, false, true]],
      ['/marke', ['marke: true', 'Alles: page'], [false, true, false]],
      ['/verein/satzung', ['Satzung: page'], [false, false, false]],
    ])('comes with its marks and its open group: %s', async (address, marks, open) => {
      const router = await openRouter(address)
      const { container, start } = await openServerPage(CHAPTERS, {}, [router])
      const readOpen = () => [...container.querySelectorAll('details')].map((area) => area.open)
      expect(listMarks(container)).toEqual(marks)
      expect(readOpen()).toEqual(open)
      start()
      await flushPromises()
      expect(listMarks(container)).toEqual(marks)
      expect(readOpen()).toEqual(open)
    })
  })

  describe('warns', () => {
    /**
     * Shows a row.
     *
     * @param attributes - Attributes of the navigation.
     * @param content - What stands in the row.
     * @returns The mounted row.
     */
    function mountRow(attributes: string, content: string): VueWrapper {
      return mountExample(`<DbfNavigation row ${attributes}>${content}</DbfNavigation>`, {
        areas: ['Logo', 'Farben', 'Schrift', 'Symbole'],
      })
    }

    /**
     * List with four links and a call to action.
     */
    const FIVE_ENTRIES = `
      <DbfNavigationList>
        <DbfNavigationLink v-for="area in areas" :key="area" :to="area">{{ area }}</DbfNavigationLink>
        <li><DbfCallToAction to="/antrag">Mitglied werden</DbfCallToAction></li>
      </DbfNavigationList>`

    it('if it has no name', () => {
      mountRow('', '<DbfNavigationList />')
      expectWarning('Missing required prop: "label"')
    })

    it('if a group stands in a row', () => {
      mountRow('label="Bereiche"', '<DbfNavigationGroup title="Marke" />')
      expectWarning('A group cannot stand in a row')
    })

    it('if a row with more than four entries has no menu', () => {
      mountRow('label="Bereiche"', FIVE_ENTRIES)
      expectWarning('needs a `menuTitle`')
    })

    it.each(['menu-title="Menü"', 'secondary'])('not if such a row has %s', (attribute) => {
      expect(mountRow(`label="Bereiche" ${attribute}`, FIVE_ENTRIES).findAll('li')).toHaveLength(5)
    })
  })
})
