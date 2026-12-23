/**
 * Checks that components know the address of the page, with a router and without one.
 *
 * @module
 */
import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { createSSRApp, defineComponent, nextTick } from 'vue'
import { createMemoryHistory, createRouter, type Router } from 'vue-router'
import { renderToString } from 'vue/server-renderer'
import { usePageAddress } from '../page-address.ts'

/**
 * Component that shows the address of the page.
 */
const AddressLine = defineComponent({
  setup: () => ({ address: usePageAddress() }),
  template: `<p>{{ address ?? 'unbekannt' }}</p>`,
})

/**
 * Creates the router of an app whose pages lie below the path `/app/`.
 *
 * @returns The router.
 */
function createAppRouter(): Router {
  return createRouter({
    history: createMemoryHistory('/app/'),
    routes: [{ path: '/:page(.*)', component: { render: () => null } }],
  })
}

/**
 * Shows the address in an app without a router.
 *
 * @returns The mounted component.
 */
function mountWithoutRouter(): VueWrapper {
  return mount(AddressLine)
}

describe('usePageAddress', () => {
  afterEach(() => {
    window.history.replaceState(null, '', '/')
  })

  it('follows the router of the app', async () => {
    const router = createAppRouter()
    await router.push('/marke/farben?ansicht=liste#blau')
    const line = mount(AddressLine, { global: { plugins: [router] } })
    expect(line.text()).toBe('/marke/farben?ansicht=liste#blau')
    await router.push('/marke/logo')
    await nextTick()
    expect(line.text()).toBe('/marke/logo')
  })

  it('knows the address already on the server if the app has a router', async () => {
    const router = createAppRouter()
    await router.push('/marke/farben')
    expect(await renderToString(createSSRApp(AddressLine).use(router))).toBe('<p>/marke/farben</p>')
  })

  it('reads the address bar in an app without a router', async () => {
    window.history.replaceState(null, '', '/marke/farben?ansicht=liste#blau')
    const line = mountWithoutRouter()
    await nextTick()
    expect(line.text()).toBe('/marke/farben?ansicht=liste#blau')
  })

  it.each(['hashchange', 'popstate'])('looks again after the event %s', async (event) => {
    const line = mountWithoutRouter()
    window.history.replaceState(null, '', '/#gelb')
    window.dispatchEvent(new Event(event))
    await nextTick()
    expect(line.text()).toBe('/#gelb')
  })

  it('knows no address on the server without a router, and until the page has been taken over', async () => {
    expect(await renderToString(createSSRApp(AddressLine))).toBe('<p>unbekannt</p>')
  })
})
