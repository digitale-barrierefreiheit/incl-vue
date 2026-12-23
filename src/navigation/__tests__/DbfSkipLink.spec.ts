/**
 * Checks the skip link: its HTML, as the manual prescribes it, and that it leads past the navigation in
 * every app.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { createRouter, createWebHashHistory } from 'vue-router'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'
import { openRouter } from '../../__tests__/routers.ts'

describe('DbfSkipLink', () => {
  it('leads to the content', () => {
    expect(renderExample('<DbfSkipLink to="#inhalt" />')).toBe(
      canonicalize('<a class="skip-link" href="#inhalt">Zum Inhalt springen</a>'),
    )
  })

  it('takes other words from its slot', () => {
    const link = mountExample('<DbfSkipLink to="#suche">Zur Suche springen</DbfSkipLink>')
    expect(link.get('a').text()).toBe('Zur Suche springen')
  })

  /**
   * Follows a skip link in an app with a router.
   *
   * @param router - Router of the app.
   * @returns Whether the browser itself goes to the content.
   */
  function followSkipLink(router: Parameters<typeof mountExample>[2]): boolean {
    const page = mountExample(
      '<div><DbfSkipLink to="#inhalt" /><main id="inhalt" tabindex="-1">Text</main></div>',
      {},
      router,
    )
    const click = new MouseEvent('click', { bubbles: true, cancelable: true })
    return page.get('a').element.dispatchEvent(click)
  }

  it('leaves the way to the browser', async () => {
    expect(followSkipLink([await openRouter('/')])).toBe(true)
  })

  it('moves the focus itself where the router needs the address behind the `#`', () => {
    const router = createRouter({
      history: createWebHashHistory(),
      routes: [{ path: '/:page(.*)', component: { render: () => null } }],
    })
    expect(followSkipLink([router])).toBe(false)
    expect(document.activeElement?.id).toBe('inhalt')
  })
})
