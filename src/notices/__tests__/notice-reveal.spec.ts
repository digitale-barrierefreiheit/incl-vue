/**
 * Checks when a notice comes into view by itself, and what comes into view with it.
 *
 * @module
 */
import type { VueWrapper } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick, reactive } from 'vue'
import { mountExample } from '../../__tests__/examples.ts'

/**
 * How the page scrolls to an element: as little as needed, and at once.
 */
const NEAREST = { block: 'nearest', behavior: 'instant' }

/**
 * Page with everything that people can press or write in, above a notice.
 */
const PAGE = `
  <form @submit.prevent>
    <input id="name" />
    <textarea id="message"></textarea>
    <label id="label"><input id="checkbox" type="checkbox" /> <span>Ja</span></label>
    <input id="radio" type="radio" />
    <DbfButton id="button" type="submit"><b id="words">Senden</b></DbfButton>
    <input id="input" type="submit" />
  </form>
  <a id="link" href="#name">Zum Namen</a>
  <p id="text">Text</p>
  <DbfNotice
    v-model:open="state.isOpen"
    type="error"
    :live="state.live"
    :title="state.title"
    :unprompted="state.isUnprompted"
  >
    Text
    <template #actions><DbfButton id="retry">Noch einmal senden</DbfButton></template>
  </DbfNotice>`

/**
 * What the app tells its notice.
 */
let state: {
  /** Whether the notice is open. */
  isOpen: boolean
  /** How screen readers learn about it. */
  live: string
  /** Title of the notice. */
  title: string
  /** Whether it appears by itself. */
  isUnprompted: boolean
}

/**
 * Shows the page.
 *
 * @returns The page.
 */
function showPage(): VueWrapper {
  return mountExample(PAGE, { state })
}

/**
 * Presses a control, which takes the focus as in most browsers.
 *
 * @param page - Page with the control.
 * @param selector - Selector of the control.
 */
async function press(page: VueWrapper, selector: string): Promise<void> {
  const control = page.get<HTMLElement>(selector)
  control.element.focus()
  await control.trigger('click')
}

/**
 * Presses the Enter key in a field. The browser reports it as a click on the button that sends the
 * form, while the focus stays in the field.
 *
 * @param page - Page with the field.
 * @param selector - Selector of the field.
 */
async function pressEnterIn(page: VueWrapper, selector: string): Promise<void> {
  page.get<HTMLElement>(selector).element.focus()
  await page.get('#button').trigger('click')
}

/**
 * Opens the notice, as the answer to an action arrives.
 */
async function openNotice(): Promise<void> {
  state.isOpen = true
  await nextTick()
}

/**
 * Lists where the page has scrolled.
 *
 * @returns The selector of every element to which the page has scrolled, with the way in which it did.
 */
function listScrolls(): [string, unknown][] {
  const { contexts, calls } = vi.mocked(Element.prototype.scrollIntoView).mock
  return calls.map(([way], call) => {
    const { id, className } = contexts[call] as Element
    return [id ? `#${id}` : `.${className.split(' ')[0]}`, way]
  })
}

beforeEach(() => {
  vi.spyOn(Element.prototype, 'scrollIntoView')
  state = reactive({
    isOpen: false,
    live: 'assertive',
    title: 'Der Antrag wurde nicht gesendet.',
    isUnprompted: false,
  })
})

describe('a notice that opens after an action', () => {
  it.each(['#button', '#input', '#checkbox', '#radio'])(
    'comes into view together with the control that people have pressed: %s',
    async (control) => {
      await press(showPage(), control)
      await openNotice()
      expect(listScrolls()).toEqual([
        [control, NEAREST],
        ['.notice', NEAREST],
      ])
    },
  )

  it('comes into view together with a button that has got no focus, as in Safari', async () => {
    await showPage().get('#words').trigger('click')
    await openNotice()
    expect(listScrolls()).toEqual([
      ['#button', NEAREST],
      ['.notice', NEAREST],
    ])
  })

  it('comes into view together with the field in which people have pressed the Enter key', async () => {
    await pressEnterIn(showPage(), '#name')
    await openNotice()
    expect(listScrolls()).toEqual([
      ['#name', NEAREST],
      ['.notice', NEAREST],
    ])
  })

  it('comes into view together with the button that has opened a dialog, once this one is closed', async () => {
    const page = showPage()
    const dialog = document.createElement('dialog')
    dialog.open = true
    dialog.append(document.createElement('button'))
    page.element.append(dialog)
    dialog.querySelector('button')!.click()
    dialog.open = false
    page.get<HTMLElement>('#button').element.focus()
    await openNotice()
    expect(listScrolls()).toEqual([
      ['#button', NEAREST],
      ['.notice', NEAREST],
    ])
  })

  it('comes into view although nothing has the focus since its button is gone', async () => {
    const page = showPage()
    await page.get('#button').trigger('click')
    page.get('#button').element.remove()
    await openNotice()
    expect(listScrolls().at(-1)).toEqual(['.notice', NEAREST])
  })

  it('shows its beginning if it is higher than the window', async () => {
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(window.innerHeight + 1)
    await press(showPage(), '#button')
    await openNotice()
    expect(listScrolls().at(-1)).toEqual(['.notice', { block: 'start', behavior: 'instant' }])
  })

  it.each(['Control', 'Shift', 'Alt', 'Meta', 'CapsLock', 'Escape'])(
    'comes into view after the key %s, which moves nothing',
    async (key) => {
      const page = showPage()
      await press(page, '#button')
      await page.get('#button').trigger('keydown', { key })
      await openNotice()
      expect(listScrolls()).toHaveLength(2)
    },
  )

  it.each([
    ['the wheel', 'wheel', { ctrlKey: true }],
    ['two fingers', 'touchmove', { touches: [{}, {}] }],
  ])('comes into view after people have zoomed with %s', async (_means, event, detail) => {
    const page = showPage()
    await press(page, '#button')
    await page.get('#text').trigger(event, detail)
    await openNotice()
    expect(listScrolls()).toHaveLength(2)
  })
})

describe('a notice that would interrupt people', () => {
  it.each(['Tab', 'ArrowDown', 'PageUp', 'Home', 'End', ' '])(
    'leaves the page alone after the key “%s”, which moves it or the focus',
    async (key) => {
      const page = showPage()
      await press(page, '#button')
      await page.get('#button').trigger('keydown', { key })
      await openNotice()
      expect(listScrolls()).toEqual([])
    },
  )

  it.each([
    ['written on', '#name', 'beforeinput', {}],
    ['scrolled with the wheel', '#text', 'wheel', { ctrlKey: false }],
    ['scrolled with a finger', '#text', 'touchmove', { touches: [{}] }],
    ['clicked on words', '#text', 'click', {}],
    ['followed a link', '#link', 'click', {}],
  ])('leaves the page alone after people have %s', async (_deed, selector, event, detail) => {
    const page = showPage()
    await pressEnterIn(page, '#name')
    await page.get(selector).trigger(event, detail)
    await openNotice()
    expect(listScrolls()).toEqual([])
  })

  it('leaves the page alone while the focus is in another field than before', async () => {
    const page = showPage()
    await pressEnterIn(page, '#name')
    page.get<HTMLElement>('#message').element.focus()
    await openNotice()
    expect(listScrolls()).toEqual([])
  })

  it('leaves the page alone if nobody has done anything', async () => {
    showPage()
    await openNotice()
    expect(listScrolls()).toEqual([])
  })

  it('leaves the page alone if it appears by itself', async () => {
    state.isUnprompted = true
    await press(showPage(), '#button')
    await openNotice()
    expect(listScrolls()).toEqual([])
  })

  it('leaves the page alone if it is there from the start', async () => {
    state.isOpen = true
    showPage()
    await nextTick()
    expect(listScrolls()).toEqual([])
  })

  it('leaves the page alone as it closes', async () => {
    state.isOpen = true
    await press(showPage(), '#button')
    state.isOpen = false
    await nextTick()
    expect(listScrolls()).toEqual([])
  })
})

describe('a notice that stays open during the next attempt', () => {
  /**
   * Changes the title, as another attempt has failed.
   */
  async function failAgain(): Promise<void> {
    state.title = 'Der Antrag wurde wieder nicht gesendet (Versuch 2).'
    await nextTick()
  }

  beforeEach(() => {
    state.isOpen = true
  })

  it('comes into view again with its new title', async () => {
    await press(showPage(), '#retry')
    await failAgain()
    expect(listScrolls()).toEqual([
      ['#retry', NEAREST],
      ['.notice', NEAREST],
    ])
  })

  it('comes into view with its new title if people have pressed another button', async () => {
    await press(showPage(), '#button')
    await failAgain()
    expect(listScrolls()).toEqual([
      ['#button', NEAREST],
      ['.notice', NEAREST],
    ])
  })

  it('comes into view although it has appeared by itself, if people have pressed its own button', async () => {
    state.isUnprompted = true
    const page = showPage()
    await press(page, '#button')
    await failAgain()
    expect(listScrolls()).toEqual([])
    await press(page, '#retry')
    state.title = 'Der Antrag wurde wieder nicht gesendet (Versuch 3).'
    await nextTick()
    expect(listScrolls()).toEqual([
      ['#retry', NEAREST],
      ['.notice', NEAREST],
    ])
  })

  it('leaves the page alone if it is a part of the page about which nobody has to be told', async () => {
    state.live = 'off'
    await press(showPage(), '#button')
    await failAgain()
    expect(listScrolls()).toEqual([])
  })

  it('leaves the page alone as long as it is closed', async () => {
    state.isOpen = false
    await press(showPage(), '#button')
    await failAgain()
    expect(listScrolls()).toEqual([])
  })
})

describe('several notices on a page', () => {
  /**
   * Page with one notice that can leave it and another one that stays. A button of the library would also
   * remember what people have done.
   */
  const TWO_NOTICES = `
    <button id="button">Senden</button>
    <DbfNotice v-if="state.hasFirst" type="info" live="polite">Text</DbfNotice>
    <DbfNotice v-if="state.hasSecond" v-model:open="state.isOpen" type="info" live="polite">
      Text
    </DbfNotice>`

  it('know what people have done although one of them has left the page', async () => {
    const notices = reactive({ hasFirst: true, hasSecond: true, isOpen: false })
    const page = mountExample(TWO_NOTICES, { state: notices })
    notices.hasFirst = false
    await nextTick()
    await press(page, '#button')
    notices.isOpen = true
    await nextTick()
    expect(listScrolls()).toHaveLength(2)
  })

  it('forget what people have done as soon as the last one has left the page', async () => {
    const notices = reactive({ hasFirst: true, hasSecond: false, isOpen: false })
    const page = mountExample(TWO_NOTICES, { state: notices })
    await press(page, '#button')
    notices.hasFirst = false
    await nextTick()
    notices.hasSecond = true
    await nextTick()
    notices.isOpen = true
    await nextTick()
    expect(listScrolls()).toEqual([])
  })
})
