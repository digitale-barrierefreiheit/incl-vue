/**
 * Checks how an app without Nuxt opens its links: through Vue Router where it can, otherwise through
 * the browser.
 *
 * @module
 */
import { mount, type VueWrapper } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter, RouterLink } from 'vue-router'
import PlainLink from '../PlainLink.vue'

/**
 * Router of an app whose pages lie below the path `/app/`.
 */
const router = createRouter({
  history: createMemoryHistory('/app/'),
  routes: [{ path: '/:page(.*)', component: { render: () => null } }],
})

/**
 * Shows a link in an app that uses Vue Router.
 *
 * @param to - Path or address that the link leads to.
 * @param external - Whether the browser opens the destination.
 * @returns The mounted link.
 */
function mountWithRouter(to: string, external = false): VueWrapper {
  return mount(PlainLink, {
    props: { to, external },
    slots: { default: 'Mehr' },
    global: { plugins: [router] },
  })
}

describe('PlainLink in an app with Vue Router', () => {
  it.each(['/marke/farben', 'marke/farben', '?seite=2', '#abschnitt'])(
    'leaves the way to %s to the router',
    (path) => {
      const link = mountWithRouter(path).getComponent(RouterLink)
      expect(link.props('to')).toBe(path)
      expect(link.attributes('href')).toMatch(/^\/app\//)
    },
  )

  it.each([
    'https://digitale-barrierefreiheit.org/',
    '//example.org/',
    'mailto:info@digitale-barrierefreiheit.org',
    'tel:+4991112345',
  ])('leaves the way to %s to the browser', (address) => {
    const link = mountWithRouter(address)
    expect(link.findComponent(RouterLink).exists()).toBe(false)
    expect(link.get('a').attributes('href')).toBe(address)
  })

  it('leaves the way to a file to the browser', () => {
    const link = mountWithRouter('/files/satzung.pdf', true)
    expect(link.get('a').attributes('href')).toBe('/files/satzung.pdf')
  })
})

describe('PlainLink in an app without a router', () => {
  it('leaves every way to the browser', () => {
    const link = mount(PlainLink, { props: { to: '/marke/farben' }, slots: { default: 'Farben' } })
    expect(link.html()).toBe('<a href="/marke/farben">Farben</a>')
  })
})
