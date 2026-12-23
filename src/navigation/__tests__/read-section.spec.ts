/**
 * Checks that a navigation marks the section of the page that someone is reading.
 *
 * @module
 */
import { flushPromises, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mountExample } from '../../__tests__/examples.ts'

/**
 * Page with three sections, which a link names by their heading, by the element around it or by the area
 * of a disclosure. A fourth one has no title, and a fifth one is missing.
 */
const PAGE = `
  <DbfNavigation label="Auf dieser Seite" secondary>
    <DbfNavigationList>
      <DbfNavigationLink to="#anatomie">Anatomie</DbfNavigationLink>
      <DbfNavigationLink to="#varianten">
        Varianten
        <template #children>
          <DbfNavigationLink to="#zeile">Zeile</DbfNavigationLink>
        </template>
      </DbfNavigationLink>
      <DbfNavigationLink to="#notiz">Notiz</DbfNavigationLink>
      <DbfNavigationLink to="#fehlt">Fehlt</DbfNavigationLink>
      <DbfNavigationLink to="/marke#anatomie">Auf einer anderen Seite</DbfNavigationLink>
    </DbfNavigationList>
  </DbfNavigation>
  <main>
    <h2 id="anatomie" data-top="1000">Anatomie</h2>
    <section id="varianten" data-top="1900"><h2 data-top="2000">Varianten</h2></section>
    <details><summary data-top="3000">Zeile</summary><p id="zeile" data-top="3100">Text</p></details>
    <p id="notiz" data-top="4000">Notiz</p>
  </main>`

/**
 * Height of the page.
 */
const PAGE_HEIGHT = 4300

/**
 * Scrolls the page, as far as the test needs it.
 *
 * @param top - Number of pixels above the window.
 */
async function scrollTo(top: number): Promise<void> {
  vi.stubGlobal('scrollY', top)
  window.dispatchEvent(new Event('scroll'))
  await vi.advanceTimersToNextFrame()
  await flushPromises()
}

/**
 * Lists the marked entries.
 *
 * @param page - Mounted page.
 * @returns The words of each.
 */
function listMarked(page: VueWrapper): string[] {
  return [...document.querySelectorAll('[aria-current="location"]')].map(
    (link) => link.textContent ?? page.html(),
  )
}

/**
 * Opens the page.
 *
 * @returns The mounted page.
 */
async function openPage(): Promise<VueWrapper> {
  window.history.replaceState(null, '', '/komponenten/navigation')
  const page = mountExample(PAGE)
  await flushPromises()
  return page
}

describe('the section that someone is reading', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame'] })
    vi.stubGlobal('innerHeight', 900)
    vi.stubGlobal('scrollY', 0)
    vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(PAGE_HEIGHT)
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function place(
      this: Element,
    ) {
      return new DOMRect(0, Number(this.getAttribute('data-top') ?? 0) - window.scrollY, 100, 20)
    })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    window.history.replaceState(null, '', '/')
  })

  it.each([
    [0, []],
    [699, []],
    [701, ['Anatomie']],
    [1699, ['Anatomie']],
    [1701, ['Varianten']],
    [2701, ['Zeile']],
  ])('is the last one whose title has reached the upper third: %s', async (top, marked) => {
    const page = await openPage()
    await scrollTo(top)
    expect(listMarked(page)).toEqual(marked)
  })

  it('is the last one at the end of the page, whose title does not get so far', async () => {
    const page = await openPage()
    await scrollTo(PAGE_HEIGHT - 900 - 1)
    expect(listMarked(page)).toEqual(['Notiz'])
  })

  it('is known as soon as the page is there', async () => {
    vi.stubGlobal('scrollY', 1800)
    expect(listMarked(await openPage())).toEqual(['Varianten'])
  })

  it('is none on a page without sections above the window', async () => {
    vi.mocked(Element.prototype.getBoundingClientRect).mockReturnValue(new DOMRect(0, 500, 100, 20))
    vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(800)
    expect(listMarked(await openPage())).toEqual([])
  })

  it('no longer matters when the navigation has gone', async () => {
    const page = await openPage()
    page.unmount()
    vi.mocked(Element.prototype.getBoundingClientRect).mockClear()
    await scrollTo(1800)
    expect(Element.prototype.getBoundingClientRect).not.toHaveBeenCalled()
  })
})
