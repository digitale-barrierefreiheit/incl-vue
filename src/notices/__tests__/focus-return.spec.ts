/**
 * Checks where the focus goes when a notice closes whose button people have pressed.
 *
 * @module
 */
import type { VueWrapper } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick, reactive } from 'vue'
import { mountExample } from '../../__tests__/examples.ts'

/**
 * Form that people send.
 */
const FORM = `
  <form @submit.prevent>
    <input id="name" />
    <select id="state"><option>Bayern</option><option>Berlin</option></select>
    <button v-if="state.hasButton" id="button" :disabled="state.isBusy">Senden</button>
  </form>`

/**
 * Notice that offers another attempt.
 */
const FAILURE = `
  <DbfNotice v-model:open="state.hasFailed" type="error" live="assertive">
    Text
    <template #actions>
      <button id="help">Hilfe zeigen</button>
      <button id="retry">Noch einmal senden</button>
    </template>
  </DbfNotice>`

/**
 * Notice that says that it has worked.
 */
const SUCCESS = `
  <DbfNotice v-model:open="state.isSent" type="success" live="polite">
    Text
    <template #actions><button id="undo">Zurückziehen</button></template>
  </DbfNotice>`

/**
 * Page with the form and both notices.
 */
const PAGE = FORM + FAILURE + SUCCESS

/**
 * What the app shows.
 */
let state: {
  /** Whether the button of the form is there. */
  hasButton: boolean
  /** Whether the button of the form is not available. */
  isBusy: boolean
  /** Whether the first notice is open. */
  hasFailed: boolean
  /** Whether the second notice is open. */
  isSent: boolean
}

/**
 * Presses a button, which takes the focus as in most browsers.
 *
 * @param page - Page with the button.
 * @param selector - Selector of the button.
 */
async function press(page: VueWrapper, selector: string): Promise<void> {
  const button = page.get<HTMLElement>(selector)
  button.element.focus()
  await button.trigger('click')
}

/**
 * Changes what the app shows, and waits until the page does so.
 *
 * @param change - What is different now.
 */
async function change(change: Partial<typeof state>): Promise<void> {
  Object.assign(state, change)
  await nextTick()
}

/**
 * Tells which element has the focus.
 *
 * @returns Its id, or an empty text if the focus is nowhere.
 */
function findFocus(): string {
  return document.activeElement!.id
}

/**
 * Lists the elements to which the page has scrolled.
 *
 * @returns The id of every element, or its class if it has none.
 */
function listScrolls(): string[] {
  const { contexts } = vi.mocked(Element.prototype.scrollIntoView).mock
  return (contexts as Element[]).map(({ id, className }) => id || className.split(' ')[0]!)
}

beforeEach(() => {
  vi.spyOn(Element.prototype, 'scrollIntoView')
  state = reactive({ hasButton: true, isBusy: false, hasFailed: false, isSent: false })
})

describe('the focus after a notice has closed', () => {
  it('returns to the button that people have pressed before the notice', async () => {
    const page = mountExample(PAGE, { state })
    await press(page, '#button')
    await change({ hasFailed: true })
    await press(page, '#help')
    await press(page, '#retry')
    await change({ hasFailed: false })
    expect(findFocus()).toBe('button')
  })

  it('returns to the field in which people have pressed the Enter key', async () => {
    const page = mountExample(PAGE, { state })
    page.get<HTMLElement>('#name').element.focus()
    await page.get('#button').trigger('click')
    await change({ hasFailed: true })
    await press(page, '#retry')
    await change({ hasFailed: false })
    expect(findFocus()).toBe('name')
  })

  it.each(['#name', '#state'])(
    'returns to the field that people have changed: %s',
    async (field) => {
      const page = mountExample(PAGE, { state })
      await press(page, '#button')
      await page.get(field).trigger('input')
      await change({ hasFailed: true })
      await press(page, '#retry')
      await change({ hasFailed: false })
      expect(`#${findFocus()}`).toBe(field)
    },
  )

  it('returns although a pressed button has got no focus, as in Safari', async () => {
    const page = mountExample(PAGE, { state })
    await page.get('#button').trigger('click')
    await change({ hasFailed: true })
    await page.get('#retry').trigger('click')
    expect(findFocus()).toBe('')
    await change({ hasFailed: false })
    expect(findFocus()).toBe('button')
  })

  it.each([
    ['below', PAGE],
    ['above', FORM + SUCCESS + FAILURE],
  ])(
    'returns before the notice disappears and the next one appears %s it',
    async (_place, template) => {
      const page = mountExample(template, { state })
      await press(page, '#button')
      await change({ hasFailed: true })
      await press(page, '#retry')
      const notices = document.getElementsByClassName('notice')
      const noticesAtReturn: string[] = []
      page.get('#button').element.addEventListener('focus', () => {
        noticesAtReturn.push(...[...notices].map(({ className }) => className))
      })
      await change({ hasFailed: false, isSent: true })
      expect(noticesAtReturn).toEqual(['notice notice-error'])
      expect([...notices].map(({ className }) => className)).toEqual(['notice notice-success'])
    },
  )

  it('returns further back if the notice before has closed too', async () => {
    const page = mountExample(PAGE, { state })
    await press(page, '#button')
    await change({ hasFailed: true })
    await press(page, '#retry')
    await change({ hasFailed: false, isSent: true })
    await press(page, '#undo')
    await change({ isSent: false })
    expect(findFocus()).toBe('button')
  })

  it('stays where people have moved it in the meantime', async () => {
    const page = mountExample(PAGE, { state })
    await press(page, '#button')
    await change({ hasFailed: true })
    await press(page, '#retry')
    page.get<HTMLElement>('#name').element.focus()
    await change({ hasFailed: false })
    expect(findFocus()).toBe('name')
  })

  it('stays nowhere if people have pressed nothing in the notice', async () => {
    const page = mountExample(PAGE, { state })
    await page.get('#button').trigger('click')
    await change({ hasFailed: true })
    await change({ hasFailed: false })
    expect(findFocus()).toBe('')
  })

  it.each([
    ['has gone', { hasButton: false }],
    ['is not available', { isBusy: true }],
  ])('is left to the app if the button before the notice %s', async (_reason, now) => {
    const page = mountExample(PAGE, { state })
    await press(page, '#button')
    await change({ hasFailed: true })
    await press(page, '#retry')
    await change({ ...now, hasFailed: false })
    expect(findFocus()).toBe('')
    expect(listScrolls()).toEqual(['button', 'notice'])
  })

  it('is left to the app if people have used nothing before the notice', async () => {
    state.hasFailed = true
    const page = mountExample(PAGE, { state })
    await press(page, '#retry')
    await change({ hasFailed: false })
    expect(findFocus()).toBe('')
    expect(listScrolls()).toEqual([])
  })
})

describe('the page after a notice has closed', () => {
  it('shows what has the focus again, at once and without scrolling more than needed', async () => {
    const page = mountExample(PAGE, { state })
    await press(page, '#button')
    await change({ hasFailed: true })
    await press(page, '#retry')
    vi.mocked(Element.prototype.scrollIntoView).mockClear()
    const focus = vi.spyOn(page.get<HTMLElement>('#button').element, 'focus')
    await change({ hasFailed: false })
    expect(focus).toHaveBeenCalledExactlyOnceWith({ preventScroll: true })
    expect(listScrolls()).toEqual(['button'])
    expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({
      block: 'nearest',
      behavior: 'instant',
    })
  })

  it.each(['#button', '#name'])(
    'shows the next notice together with what has the focus again: %s',
    async (used) => {
      const page = mountExample(PAGE, { state })
      page.get<HTMLElement>(used).element.focus()
      await page.get('#button').trigger('click')
      await change({ hasFailed: true })
      await press(page, '#retry')
      vi.mocked(Element.prototype.scrollIntoView).mockClear()
      await change({ hasFailed: false, isSent: true })
      const control = used.slice(1)
      expect(findFocus()).toBe(control)
      expect(listScrolls()).toEqual([control, control, 'notice'])
    },
  )

  it('stays where people have scrolled in the meantime, also if the next notice appears', async () => {
    const page = mountExample(PAGE, { state })
    await press(page, '#button')
    await change({ hasFailed: true })
    await press(page, '#retry')
    await page.get('form').trigger('wheel')
    vi.mocked(Element.prototype.scrollIntoView).mockClear()
    await change({ hasFailed: false, isSent: true })
    expect(findFocus()).toBe('button')
    expect(listScrolls()).toEqual([])
  })
})
