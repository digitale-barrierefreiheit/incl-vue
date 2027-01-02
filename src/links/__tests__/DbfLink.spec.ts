/**
 * Checks the link: its HTML for every kind of destination, as the manual prescribes it, and what it
 * tells the focus indicator about the text behind it.
 *
 * @module
 */
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import {
  createMemoryHistory,
  createRouter,
  createWebHashHistory,
  RouterLink,
  type RouterHistory,
} from 'vue-router'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'
import { openRouter } from '../../__tests__/routers.ts'
import DbfLink from '../DbfLink.vue'

/**
 * Renders a text with a link and tells what the link says about the text behind it.
 *
 * @param text - Template of the text, in which the link is the first one.
 * @returns Value of `data-followed-by`, or `undefined` if the link says nothing.
 */
function readFollower(text: string): string | undefined {
  return mountExample(text).get<HTMLAnchorElement>('a').element.dataset.followedBy
}

/**
 * Tells who opens a destination in an app with Vue Router.
 *
 * @param to - Destination of the link.
 * @param history - How the router writes the pages of the app into the address.
 * @returns Whether the router opens it, and not the browser.
 */
function opensInRouter(to: string, history: RouterHistory): boolean {
  const router = createRouter({
    history,
    routes: [{ path: '/:page(.*)', component: { render: () => null } }],
  })
  const link = mount(DbfLink, {
    props: { to },
    slots: { default: 'Mehr' },
    global: { plugins: [router] },
  })
  return link.findComponent(RouterLink).exists()
}

describe('DbfLink', () => {
  it('leads to a page of the app without a symbol', () => {
    expect(renderExample('<DbfLink to="/marke/farben">Farben</DbfLink>')).toBe(
      canonicalize('<a href="/marke/farben" data-followed-by="space">Farben</a>'),
    )
  })

  it('states format and size of a file', () => {
    expect(
      renderExample(`
        <DbfLink
          to="/files/satzung.pdf"
          :file="{ format: 'PDF', bytes: 396900 }">
          Satzung
        </DbfLink>`),
    ).toBe(
      canonicalize(
        `<a class="file-link" href="/files/satzung.pdf" data-followed-by="space">Satzung <span
          class="file-link-details">(PDF, 388&#8239;KB)</span></a>`,
      ),
    )
  })

  it('says that it leads to another website and in which language', () => {
    expect(
      renderExample(`
        <DbfLink to="https://www.w3.org/TR/WCAG22/" hreflang="en">
          WCAG 2.2 (englisch)
        </DbfLink>`),
    ).toBe(
      canonicalize(
        `<a class="link-external" href="https://www.w3.org/TR/WCAG22/" hreflang="en"
          data-followed-by="space">WCAG 2.2 (englisch)<span
          class="visually-hidden"> (externer Link)</span></a>`,
      ),
    )
  })

  it('says that people sign in at the destination', () => {
    expect(
      renderExample('<DbfLink to="/mitglieder" sign-in-required>Mitgliederbereich</DbfLink>'),
    ).toBe(
      canonicalize(
        `<a class="link-protected" href="/mitglieder" data-followed-by="space">Mitgliederbereich<span
          class="visually-hidden"> (Anmeldung nötig)</span></a>`,
      ),
    )
  })

  it('says that people sign in on another website', () => {
    expect(
      renderExample(`
        <DbfLink to="https://digitalebarrierefreiheit.sharepoint.com/" sign-in-required>
          Mitgliederbereich
        </DbfLink>`),
    ).toBe(
      canonicalize(
        `<a class="link-external link-protected"
          href="https://digitalebarrierefreiheit.sharepoint.com/"
          data-followed-by="space">Mitgliederbereich<span
          class="visually-hidden"> (externer Link, Anmeldung nötig)</span></a>`,
      ),
    )
  })

  it('keeps the space between words and elements in its text', () => {
    const link = mountExample(`
      <DbfLink to="/wcag">
        Die <abbr>WCAG</abbr> im Überblick
      </DbfLink>`).get('a')
    expect(link.element.textContent).toBe('Die WCAG im Überblick')
  })

  it('leaves the way to a section of the page to the browser, which also moves the focus there', () => {
    expect(opensInRouter('#termine', createMemoryHistory())).toBe(false)
    expect(opensInRouter('/verein#termine', createMemoryHistory())).toBe(true)
  })

  it('leaves the way to a section to a router that keeps the pages themselves behind the #', () => {
    expect(opensInRouter('#termine', createWebHashHistory())).toBe(true)
  })

  it('carries no mark on the page to which it leads, because only navigations say where people are', async () => {
    const global = { plugins: [await openRouter('/start')] }
    const link = mount(DbfLink, { props: { to: '/start' }, slots: { default: 'Start' }, global })
    expect(link.findComponent(RouterLink).exists()).toBe(true)
    expect(link.attributes('aria-current')).toBeUndefined()
  })

  it('passes attributes on to the link', () => {
    const link = mountExample(
      '<DbfLink to="/start" class="logo" aria-current="page">Start</DbfLink>',
    )
    expect(link.get('a').attributes()).toMatchObject({ class: 'logo', 'aria-current': 'page' })
  })

  it.each([
    ['<p>Lies <DbfLink to="/a">mehr</DbfLink> darüber.</p>', 'space'],
    ['<p>Lies <DbfLink to="/a">mehr</DbfLink></p>', 'space'],
    ['<p>Lies <DbfLink to="/a">mehr</DbfLink>&nbsp;darüber.</p>', 'space'],
    ['<p>Lies <DbfLink to="/a">mehr</DbfLink><br>Oder nicht.</p>', 'space'],
    ['<p>Lies <DbfLink to="/a">mehr</DbfLink>.</p>', 'punctuation'],
    ['<p>Lies (hier <DbfLink to="/a">mehr</DbfLink>).</p>', 'punctuation'],
    ['<p>Lies <em>hier <DbfLink to="/a">mehr</DbfLink></em>, bitte.</p>', 'punctuation'],
    [
      '<p>Lies <DbfLink to="/a">mehr</DbfLink><span class="visually-hidden"> laut</span>!</p>',
      'punctuation',
    ],
    ['<div>Lies <DbfLink to="/a">mehr</DbfLink><p>Absatz</p></div>', 'space'],
    ['<p>Lies „<DbfLink to="/a">mehr</DbfLink>“.</p>', undefined],
    ['<p>Der <DbfLink to="/a">Mitglieder</DbfLink>bereich</p>', undefined],
  ])('tells the focus indicator what follows it in %s', (text, follower) => {
    expect(readFollower(text)).toBe(follower)
  })

  it('looks again at the text behind it when it takes the focus', async () => {
    const text = mountExample('<p><DbfLink to="/a">Mehr</DbfLink><span>.</span></p>')
    const link = text.get('a')
    text.get('span').element.textContent = 'x'
    await link.trigger('focus')
    expect(link.attributes('data-followed-by')).toBeUndefined()
  })
})
