/**
 * Checks Tabs: their HTML with and without room for the names beside each other, how people choose a section,
 * and what the app learns of it.
 *
 * @module
 */
import { flushPromises, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'
import { openServerPage } from '../../__tests__/server-pages.ts'
import { expectWarning } from '../../__tests__/warnings.ts'
import { countWatchers, useColumn } from './column.ts'
import { findName, listOpenSections } from './shown-tabs.ts'

/**
 * Sample of the manual.
 */
const SAMPLE = `
  <DbfTabs label="Dein Gerät" :heading-level="3">
    <DbfTab
      id="kontrast-mac"
      label="Mac"
      title="Mehr Kontrast auf dem Mac">
      <p>
        Öffne die Systemeinstellungen, dann
        „Bedienungshilfen“ und „Anzeige“.
      </p>
    </DbfTab>
    <DbfTab
      id="kontrast-android"
      label="Android"
      title="Mehr Kontrast auf Android">
      <p>Öffne die Einstellungen, dann „Display“.</p>
    </DbfTab>
  </DbfTabs>`

/**
 * Tabs with four sections, whose model the app knows.
 */
const DEVICES = `
  <DbfTabs v-model="device" label="Dein Gerät" :heading-level="3">
    <DbfTab id="mac" label="Mac" title="Mehr Kontrast auf dem Mac">
      <p>Öffne die <a href="/mac">Systemeinstellungen</a>.</p>
    </DbfTab>
    <DbfTab id="iphone" label="iPhone" title="Mehr Kontrast auf dem iPhone">Text</DbfTab>
    <DbfTab id="android" label="Android" title="Mehr Kontrast auf Android">Text</DbfTab>
    <DbfTab id="windows" label="Windows" title="Mehr Kontrast unter Windows">Text</DbfTab>
  </DbfTabs>`

/**
 * Shows Tabs and waits until they know how much room they have.
 *
 * @param template - Template with the Tabs.
 * @param state - Values that the template uses.
 * @returns The mounted example.
 */
async function openTabs(
  template = DEVICES,
  state: Record<string, unknown> = { device: ref<string>() },
): Promise<VueWrapper> {
  const example = mountExample(template, state)
  await flushPromises()
  return example
}

/**
 * Presses a key where the focus is.
 *
 * @param key - Name of the key.
 * @param options - Other keys that are held, and whether this one is held already.
 * @returns Whether the browser still does itself what the key is for.
 */
async function press(key: string, options: KeyboardEventInit = {}): Promise<boolean> {
  const isFree = document.activeElement!.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...options }),
  )
  await flushPromises()
  return isFree
}

afterEach(() => {
  window.history.replaceState(null, '', '/')
  document.documentElement.removeAttribute('dir')
})

describe('Tabs from the server', () => {
  useColumn(true)

  it('are a list of links above all sections', async () => {
    const { container } = await openServerPage(SAMPLE)
    expect(canonicalize(container.innerHTML)).toBe(
      canonicalize(`
        <div class="tabs">
          <ul class="tabs-list" role="list" aria-label="Dein Gerät">
            <li><a class="tab" href="#kontrast-mac" data-words="Mac">Mac</a></li>
            <li><a class="tab" href="#kontrast-android" data-words="Android">Android</a></li>
          </ul>
          <section class="tab-panel" id="kontrast-mac">
            <h3>Mehr Kontrast auf dem Mac</h3>
            <p>
              Öffne die Systemeinstellungen, dann
              „Bedienungshilfen“ und „Anzeige“.
            </p>
          </section>
          <section class="tab-panel" id="kontrast-android">
            <h3>Mehr Kontrast auf Android</h3>
            <p>Öffne die Einstellungen, dann „Display“.</p>
          </section>
        </div>`),
    )
    expect([...container.querySelectorAll('[id]')].map(({ id }) => id)).toEqual([
      'kontrast-mac-tab',
      'kontrast-android-tab',
      'kontrast-mac',
      'kontrast-android',
    ])
  })

  it('become tabs as soon as their scripts have arrived', async () => {
    const { container, start } = await openServerPage(SAMPLE)
    start()
    await flushPromises()
    expect(container.querySelector('.tabs')!.hasAttribute('data-has-script')).toBe(true)
    expect(container.querySelector('ul')!.getAttribute('role')).toBe('tablist')
    expect(listOpenSections()).toEqual(['kontrast-mac'])
  })

  it('listen for clicks only on their names, or NVDA would call the whole list clickable', async () => {
    const listen = vi.spyOn(EventTarget.prototype, 'addEventListener')
    const { start } = await openServerPage(SAMPLE)
    start()
    const { calls, contexts } = listen.mock
    expect(contexts.filter((_, call) => calls[call]![0] === 'click')).toEqual([
      findName('Mac'),
      findName('Android'),
    ])
  })
})

describe('Tabs in a wide column', () => {
  useColumn(true)

  it('show one section below the names, and tell screen readers so', async () => {
    const tabs = await openTabs(SAMPLE)
    expect(canonicalize(tabs.html({ raw: true }))).toBe(
      canonicalize(`
        <div class="tabs" data-has-script>
          <ul class="tabs-list" role="tablist" aria-label="Dein Gerät">
            <li role="none">
              <a class="tab" id="kontrast-mac-tab" href="#kontrast-mac" data-words="Mac" role="tab"
                aria-controls="kontrast-mac" aria-selected="true" tabindex="0">Mac</a>
            </li>
            <li role="none">
              <a class="tab" id="kontrast-android-tab" href="#kontrast-android" data-words="Android"
                role="tab" aria-controls="kontrast-android" aria-selected="false"
                tabindex="-1">Android</a>
            </li>
          </ul>
          <section class="tab-panel" id="kontrast-mac" role="tabpanel"
            aria-labelledby="kontrast-mac-tab" tabindex="0">
            <h3>Mehr Kontrast auf dem Mac</h3>
            <p>
              Öffne die Systemeinstellungen, dann
              „Bedienungshilfen“ und „Anzeige“.
            </p>
          </section>
          <section class="tab-panel" id="kontrast-android" hidden="until-found">
            <h3>Mehr Kontrast auf Android</h3>
            <p>Öffne die Einstellungen, dann „Display“.</p>
          </section>
        </div>`),
    )
  })

  it('open the section whose name people click', async () => {
    const device = ref<string>()
    await openTabs(DEVICES, { device })
    findName('Android').click()
    await flushPromises()
    expect(listOpenSections()).toEqual(['android'])
    expect(document.activeElement).toBe(findName('Android'))
    expect(device.value).toBe('android')
  })

  it('open a section with the arrow keys, Home and End, and go round at both ends', async () => {
    await openTabs()
    findName('Mac').focus()
    for (const [key, name] of [
      ['ArrowRight', 'iPhone'],
      ['ArrowLeft', 'Mac'],
      ['ArrowLeft', 'Windows'],
      ['ArrowRight', 'Mac'],
      ['End', 'Windows'],
      ['Home', 'Mac'],
      [' ', 'Mac'],
    ] as const) {
      expect(await press(key), `${key} does nothing else`).toBe(false)
      expect(document.activeElement, key).toBe(findName(name))
      expect(listOpenSections(), key).toEqual([name.toLowerCase()])
    }
  })

  it('open the section to the right with the arrow key to the left where texts run that way', async () => {
    document.documentElement.dir = 'rtl'
    await openTabs()
    findName('Mac').focus()
    await press('ArrowLeft')
    expect(document.activeElement).toBe(findName('iPhone'))
    await press('ArrowRight')
    expect(document.activeElement).toBe(findName('Mac'))
  })

  it.each([
    ['altKey', 'ArrowRight'],
    ['ctrlKey', 'Home'],
    ['metaKey', 'ArrowLeft'],
  ])('leave a key to the browser while people hold another one: %s', async (modifier, key) => {
    await openTabs()
    findName('Mac').focus()
    expect(await press(key, { [modifier]: true })).toBe(true)
    expect(listOpenSections()).toEqual(['mac'])
  })

  it('leave every other key to the browser', async () => {
    await openTabs()
    findName('Mac').focus()
    expect(await press('ArrowDown')).toBe(true)
    expect(await press('Enter')).toBe(true)
  })

  it.each(['ctrlKey', 'metaKey', 'shiftKey', 'altKey'])(
    'leave a click to the browser while people hold a key: %s',
    async (modifier) => {
      await openTabs()
      const click = new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        [modifier]: true,
      })
      findName('Android').addEventListener('click', (event) => {
        expect(event.defaultPrevented).toBe(false)
        event.preventDefault()
      })
      findName('Android').dispatchEvent(click)
      await flushPromises()
      expect(listOpenSections()).toEqual(['mac'])
      expect.assertions(2)
    },
  )

  it('open a section in which the search of the browser has found something', async () => {
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView')
    const device = ref<string>()
    await openTabs(DEVICES, { device })
    const section = document.querySelector('#android')!
    section.dispatchEvent(new Event('beforematch', { bubbles: true }))
    await flushPromises()
    expect(listOpenSections()).toEqual(['android'])
    expect(scrollIntoView.mock.contexts).toEqual([section])
    expect(device.value).toBe('android')
  })

  it('stay as they are when the search finds something in a hidden part of the open section', async () => {
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView')
    await openTabs()
    document.querySelector('#mac p')!.dispatchEvent(new Event('beforematch', { bubbles: true }))
    await flushPromises()
    expect(listOpenSections()).toEqual(['mac'])
    expect(scrollIntoView).not.toHaveBeenCalled()
  })

  it('tell the app from the start which section is open', async () => {
    const device = ref<string>()
    await openTabs(DEVICES, { device })
    expect(device.value).toBe('mac')
  })

  it('open the section that the app chooses, and leave the focus where it is', async () => {
    const device = ref('android')
    await openTabs(DEVICES, { device })
    expect(listOpenSections()).toEqual(['android'])
    device.value = 'windows'
    await flushPromises()
    expect(listOpenSections()).toEqual(['windows'])
    expect(document.activeElement).toBe(document.body)
    expect(window.location.hash).toBe('')
  })

  it('open the first section if there is none that the app has chosen', async () => {
    await openTabs(DEVICES, { device: ref('linux') })
    expect(listOpenSections()).toEqual(['mac'])
  })

  it('follow the app when it leaves out a section', async () => {
    const [device, hasAndroid] = [ref('android'), ref(true)]
    await openTabs(DEVICES.replace('id="android"', 'v-if="hasAndroid" id="android"'), {
      device,
      hasAndroid,
    })
    hasAndroid.value = false
    await flushPromises()
    expect([...document.querySelectorAll('.tab')].map((name) => name.textContent)).toEqual([
      'Mac',
      'iPhone',
      'Windows',
    ])
    expect(listOpenSections()).toEqual(['mac'])
  })

  it('go without an error if people leave their page before it has loaded', async () => {
    vi.spyOn(console, 'info').mockImplementation(() => undefined)
    const isGuide = ref(true)
    const lateContent = { setup: () => new Promise<never>(() => undefined) }
    const page = mountExample(
      `<Suspense>
        <main v-if="isGuide">${SAMPLE}<component :is="lateContent" /></main>
        <main v-else>Satzung</main>
      </Suspense>`,
      { isGuide, lateContent },
    )
    isGuide.value = false
    await flushPromises()
    expect(page.text()).toBe('Satzung')
  })

  it('no longer watch their column when they have gone', async () => {
    const tabs = await openTabs()
    expect(countWatchers()).toBeGreaterThan(0)
    tabs.unmount()
    expect(countWatchers()).toBe(0)
  })
})

describe('Tabs in a narrow column', () => {
  useColumn(false)

  it('are a list of links above all sections', async () => {
    const tabs = await openTabs(SAMPLE)
    expect(tabs.get('ul').attributes('role')).toBe('list')
    expect(tabs.findAll('li[role], a[role], a[tabindex], section[role]')).toEqual([])
    expect(listOpenSections()).toEqual(['kontrast-mac', 'kontrast-android'])
  })

  it('leave clicks and keys on the links to the browser', async () => {
    await openTabs()
    const click = new MouseEvent('click', { bubbles: true, cancelable: true })
    let isFree = false
    findName('Android').addEventListener('click', (event) => {
      isFree = !event.defaultPrevented
      event.preventDefault()
    })
    findName('Android').dispatchEvent(click)
    expect(isFree).toBe(true)
    findName('Mac').focus()
    expect(await press('ArrowRight')).toBe(true)
    expect(document.activeElement).toBe(findName('Mac'))
  })
})

describe('DbfTabs', () => {
  useColumn(false)

  it('give their sections headings of the level that the app chooses', () => {
    const html = renderExample(SAMPLE.replace(':heading-level="3"', ':heading-level="6"'))
    expect(html).toContain('<h6>Mehr Kontrast auf Android</h6>')
  })

  it('pass attributes on to their outer elements', () => {
    const tabs = mountExample(`
      <DbfTabs label="Dein Gerät" :heading-level="3" class="geraete">
        <DbfTab id="mac" label="Mac" title="Mac" lang="en">Text</DbfTab>
        <DbfTab id="android" label="Android" title="Android">Text</DbfTab>
      </DbfTabs>`)
    expect(tabs.get('.tabs').classes()).toEqual(['tabs', 'geraete'])
    expect(tabs.get('#mac').attributes('lang')).toBe('en')
  })

  it.each([1, 5])('warn if there are too few sections or too many: %i', (count) => {
    mountExample(
      `<DbfTabs label="Dein Gerät" :heading-level="3">
        <DbfTab v-for="number in ${count}" :id="'geraet-' + number" :key="number" label="Mac" title="Mac" />
      </DbfTabs>`,
    )
    expectWarning('Tabs have two to four sections')
  })

  it('warn if two sections have the same id', () => {
    mountExample(`
      <DbfTabs label="Dein Gerät" :heading-level="3">
        <DbfTab id="mac" label="Mac" title="Mac">Text</DbfTab>
        <DbfTab id="mac" label="Android" title="Android">Text</DbfTab>
      </DbfTabs>`)
    expectWarning('Every section of Tabs needs an `id` of its own')
  })

  it('are needed around every section', () => {
    expect(() => mountExample('<DbfTab id="mac" label="Mac" title="Mac">Text</DbfTab>')).toThrow(
      'A `DbfTab` stands in `DbfTabs`',
    )
  })
})
