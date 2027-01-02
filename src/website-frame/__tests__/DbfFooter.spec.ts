/**
 * Checks the footer of a website: its HTML, as the manual prescribes it, and which of its links it marks.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { canonicalize, mountExample } from '../../__tests__/examples.ts'
import { listMarks, readHtml } from '../../__tests__/page-links.ts'
import { openRouter } from '../../__tests__/routers.ts'
import { openServerPage } from '../../__tests__/server-pages.ts'
import { expectWarning } from '../../__tests__/warnings.ts'

/**
 * Files of the logo.
 */
const LOGO = { light: '/logo.svg', dark: '/logo-dunkel.svg' }

/**
 * Row with what the law asks for.
 */
const LEGAL_LINKS = `
  <DbfNavigation label="Rechtliches" row secondary>
    <DbfNavigationList>
      <DbfNavigationLink to="/impressum">Impressum</DbfNavigationLink>
      <DbfNavigationLink to="/datenschutz">Datenschutz</DbfNavigationLink>
    </DbfNavigationList>
  </DbfNavigation>`

/**
 * Describes the contact as the manual prescribes it.
 *
 * @param name - Name in the alternative text of the logo.
 * @param motto - Motto below the logo.
 * @returns The HTML of the contact with an address.
 */
function describeContact(name: string, motto: string): string {
  return `
    <div class="footer-contact">
      <a href="/">
        <img class="in-light-mode" src="/logo.svg" alt="${name} – Startseite" width="240" height="54">
        <img class="in-dark-mode" src="/logo-dunkel.svg" alt="${name} – Startseite" width="240" height="54">
      </a>
      <p class="footer-motto">${motto}</p>
      <p>Postfach 4104</p>
    </div>`
}

describe('DbfFooter', () => {
  it('shows the contact, groups of links beside it, and rows of links below', () => {
    const page = mountExample(
      `<DbfFooter :logo="LOGO">
        <template #contact><p>Postfach 4104</p></template>
        <DbfNavigation label="Verein">
          <DbfNavigationList title="Verein">
            <DbfNavigationLink to="/wer-wir-sind">Wer wir sind</DbfNavigationLink>
          </DbfNavigationList>
        </DbfNavigation>
        <template #rows>${LEGAL_LINKS}</template>
      </DbfFooter>`,
      { LOGO },
    )
    expect(readHtml(page)).toBe(
      canonicalize(`
        <footer class="footer">
          <div class="footer-content">
            <div class="footer-parts">
              ${describeContact('Digitale Barrierefreiheit e.V.', 'Inklusion beginnt online')}
              <nav class="navigation" aria-label="Verein">
                <p class="navigation-title" id="verein">Verein</p>
                <ul class="navigation-list" aria-labelledby="verein">
                  <li><a href="/wer-wir-sind">Wer wir sind</a></li>
                </ul>
              </nav>
            </div>
            <nav class="navigation navigation-row navigation-secondary" aria-label="Rechtliches">
              <ul class="navigation-list">
                <li><a href="/impressum">Impressum</a></li>
                <li><a href="/datenschutz">Datenschutz</a></li>
              </ul>
            </nav>
          </div>
        </footer>`),
    )
  })

  it('takes another name and another motto', () => {
    const html = mountExample(
      `<DbfFooter :logo="LOGO" name="Beispielverein" motto="Gemeinsam geht es leichter">
        <template #contact><p>Postfach 4104</p></template>
        <template #rows>${LEGAL_LINKS}</template>
      </DbfFooter>`,
      { LOGO },
    )
    expect(canonicalize(html.get('.footer-contact').html({ raw: true }))).toBe(
      canonicalize(describeContact('Beispielverein', 'Gemeinsam geht es leichter')),
    )
  })

  it.each([
    ['/spenden', ['Spenden: page']],
    ['/spenden/danke', []],
    ['/impressum', ['Impressum: page']],
  ])('marks only the link to the page itself, not its area: %s', async (address, marks) => {
    const router = await openRouter(address)
    const { container, start } = await openServerPage(
      `<DbfFooter :logo="LOGO">
        <template #contact><p>Postfach 4104</p></template>
        <DbfNavigation label="Verein">
          <DbfNavigationList title="Verein">
            <DbfNavigationLink to="/spenden">Spenden</DbfNavigationLink>
          </DbfNavigationList>
        </DbfNavigation>
        <template #rows>${LEGAL_LINKS}</template>
      </DbfFooter>`,
      { LOGO },
      [router],
    )
    expect(listMarks(container)).toEqual(marks)
    start()
    await nextTick()
    expect(listMarks(container)).toEqual(marks)
  })

  it('warns without a link to what the law asks for', () => {
    mountExample(
      `<DbfFooter :logo="LOGO">
        <template #contact><a href="tel:+4991147794240">+49 911 4779424-0</a></template>
        <template #rows><p>Impressum</p></template>
      </DbfFooter>`,
      { LOGO },
    )
    expectWarning('The slot `rows` needs links')
  })
})
