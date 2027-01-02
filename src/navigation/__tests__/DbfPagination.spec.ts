/**
 * Checks the pagination: its HTML, as the manual prescribes it, and how the page to which people turn
 * begins when the app opens it without loading it anew.
 *
 * @module
 */
import { flushPromises, type VueWrapper } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { computed, defineComponent, ref } from 'vue'
import { createRouter, createWebHistory, useRoute, type Router } from 'vue-router'
import { waitForDrawing } from '../../__tests__/drawing.ts'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'
import { openRouter } from '../../__tests__/routers.ts'
import { openServerPage } from '../../__tests__/server-pages.ts'
import { expectWarning } from '../../__tests__/warnings.ts'

/**
 * Pagination of an example that has twelve pages.
 */
const PAGINATION = `
  <DbfPagination
    label="Seiten der Suchergebnisse"
    :page="page"
    :pages="12"
    :to="(page) => \`/kb?seite=\${page}\`" />`

/**
 * Lists the words of the links in a pagination.
 *
 * @param pagination - The mounted example.
 * @returns What screen readers read out, in the order of the links.
 */
function listLinks(pagination: VueWrapper): string[] {
  return pagination.findAll('a').map((link) => link.text())
}

describe('DbfPagination', () => {
  it('leads to the pages beside the current one, and to the first and the last one', () => {
    const html = renderExample(`
      <DbfPagination
        label="Seiten der Suchergebnisse"
        :page="5"
        :pages="12"
        :to="(page) => \`/kb?seite=\${page}\`" />`)
    expect(html.replaceAll(' data-followed-by="space"', '')).toBe(
      canonicalize(`
        <nav class="pagination" aria-label="Seiten der Suchergebnisse">
          <a class="pagination-previous" href="/kb?seite=4">Vorige Seite</a>
          <ul class="pagination-list">
            <li><a href="/kb?seite=1"><span class="visually-hidden">Seite </span>1</a></li>
            <li class="pagination-gap" aria-hidden="true">…</li>
            <li><a href="/kb?seite=4"><span class="visually-hidden">Seite </span>4</a></li>
            <li>
              <a href="/kb?seite=5" aria-current="page"><span class="visually-hidden">Seite </span>5</a>
            </li>
            <li><a href="/kb?seite=6"><span class="visually-hidden">Seite </span>6</a></li>
            <li class="pagination-gap" aria-hidden="true">…</li>
            <li><a href="/kb?seite=12"><span class="visually-hidden">Seite </span>12</a></li>
          </ul>
          <a class="pagination-next" href="/kb?seite=6">Nächste Seite</a>
        </nav>`),
    )
  })

  it.each([
    [1, ['Seite 1', 'Seite 2', 'Seite 12', 'Nächste Seite']],
    [12, ['Vorige Seite', 'Seite 1', 'Seite 11', 'Seite 12']],
  ])('has no link that leads nowhere on page %i', (page, links) => {
    expect(listLinks(mountExample(PAGINATION, { page }))).toEqual(links)
  })

  it('shows the current page in a filled box if the app wants it', () => {
    const pagination = mountExample(
      '<DbfPagination label="Seiten" :page="1" :pages="3" :to="String" current-in-box />',
    )
    expect(pagination.get('nav').classes()).toEqual(['pagination', 'pagination-current-in-box'])
  })

  it.each([0, 1])('shows nothing for a list with %i pages', (pages) => {
    const pagination = mountExample(
      '<DbfPagination label="Seiten" :page="1" :pages="pages" :to="String" />',
      { pages },
    )
    expect(pagination.find('*').exists()).toBe(false)
  })

  it('marks only the current page, although all addresses have the same path', async () => {
    const pagination = mountExample(PAGINATION, { page: 5 }, [await openRouter('/kb?seite=5')])
    expect(pagination.findAll('[aria-current]').map((link) => link.text())).toEqual(['Seite 5'])
  })

  it('marks only the current page also on the server', async () => {
    const { container } = await openServerPage(PAGINATION, { page: 5 }, [
      await openRouter('/kb?seite=5'),
    ])
    const marked = [...container.querySelectorAll('[aria-current]')]
    expect(marked.map((link) => link.textContent)).toEqual(['Seite 5'])
  })

  it.each([0, 13, NaN])('warns if there is no current page: %d of 12', (page) => {
    mountExample(PAGINATION, { page })
    expectWarning('The `page` of a pagination lies between 1 and `pages`')
  })
})

/**
 * Text around the pagination that a page shows.
 */
const LIST = `
  <main>
    <input aria-label="Suche" />
    <h1>Artikel, Seite {{ page }} von 12</h1>
    <DbfPagination
      v-if="!isLoading"
      label="Seiten der Artikel"
      :page="page"
      :pages="12"
      :to="(page) => \`/kb?seite=\${page}\${section}\`" />
    <h2 id="liste">Liste</h2>
  </main>`

/**
 * Whether the list waits for its entries, so that it has no pagination.
 */
const isLoading = ref(false)

/**
 * Section to which the addresses of the pages lead.
 */
const section = ref('')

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
 * Opens an app with a long list.
 *
 * @param address - Address of the page.
 * @returns The router of the app.
 */
async function openList(address: string): Promise<Router> {
  window.history.replaceState(null, '', address)
  const List = defineComponent({
    setup: () => {
      const route = useRoute()
      return { page: computed(() => Number(route.query.seite ?? 1)), isLoading, section }
    },
    template: LIST,
  })
  const router = createRouter({
    history: createWebHistory(),
    routes: [{ path: '/:path(.*)', component: List }],
  })
  mountExample('<RouterView />', {}, [router])
  await router.isReady()
  await flushPromises()
  return router
}

/**
 * Turns to another page with the keyboard.
 *
 * @param words - Words of the link.
 */
async function turnTo(words: string): Promise<void> {
  const links = [...document.querySelectorAll<HTMLElement>('.pagination a')]
  const link = links.find(({ textContent }) => textContent === words)!
  link.focus()
  link.click()
  await waitForDrawing()
}

describe('a page to which people turn', () => {
  beforeEach(() => {
    isLoading.value = false
    section.value = ''
    vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
  })

  it.each(['Nächste Seite', 'Seite 6', 'Seite 12'])(
    'begins at its top, with the focus on its title: %s',
    async (words) => {
      await openList('/kb?seite=5')
      await turnTo(words)
      expect(document.activeElement).toBe(find('h1'))
      expect(window.scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 0, behavior: 'instant' })
    },
  )

  it('begins as soon as the app shows it', async () => {
    const router = await openList('/kb?seite=5')
    const stop = router.afterEach(() => {
      isLoading.value = true
    })
    await turnTo('Seite 6')
    stop()
    expect(document.activeElement).toBe(document.body)
    isLoading.value = false
    await waitForDrawing()
    expect(document.activeElement).toBe(find('h1'))
  })

  it('begins at the section to which its address leads', async () => {
    section.value = '#liste'
    await openList('/kb?seite=5')
    await turnTo('Seite 6')
    expect(document.activeElement).toBe(find('h2'))
    expect(window.scrollTo).not.toHaveBeenCalled()
  })

  it('leaves people alone who have gone on in the meantime', async () => {
    const router = await openList('/kb?seite=5')
    const stop = router.afterEach(() => find('input').focus())
    await turnTo('Seite 6')
    stop()
    expect(document.activeElement).toBe(find('input'))
    expect(window.scrollTo).not.toHaveBeenCalled()
  })

  it('is not one that the app opens by itself, such as after a search', async () => {
    const router = await openList('/kb?seite=5')
    find('.pagination a').focus()
    await router.push('/kb?seite=1')
    await waitForDrawing()
    expect(find('h1').textContent).toBe('Artikel, Seite 1 von 12')
    expect(document.activeElement).not.toBe(find('h1'))
    expect(window.scrollTo).not.toHaveBeenCalled()
  })

  it('is not one that the router refuses to open', async () => {
    const router = await openList('/kb?seite=5')
    const allow = router.beforeEach(() => false)
    await turnTo('Seite 6')
    allow()
    await router.push('/kb?seite=6')
    await waitForDrawing()
    expect(find('h1').textContent).toBe('Artikel, Seite 6 von 12')
    expect(document.activeElement).not.toBe(find('h1'))
  })

  it('begins at its top also if the router leads people to another address', async () => {
    const router = await openList('/kb?seite=5')
    router.beforeEach(({ query }) => (query.seite === '1' ? '/kb' : true))
    await turnTo('Seite 1')
    expect(router.currentRoute.value.fullPath).toBe('/kb')
    expect(document.activeElement).toBe(find('h1'))
  })

  it('is forgotten if people go elsewhere before the app has shown it', async () => {
    const router = await openList('/kb?seite=5')
    const stop = router.afterEach(() => {
      isLoading.value = true
    })
    await turnTo('Seite 6')
    stop()
    await router.push('/kb?seite=1')
    isLoading.value = false
    await waitForDrawing()
    expect(find('h1').textContent).toBe('Artikel, Seite 1 von 12')
    expect(document.activeElement).toBe(document.body)
  })

  it('is not one that opens in another tab', async () => {
    const router = await openList('/kb?seite=5')
    find('.pagination-next').dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true }),
    )
    await router.push('/kb?seite=6')
    await waitForDrawing()
    expect(document.activeElement).not.toBe(find('h1'))
  })
})
