/**
 * Checks that a part of a page hears of the clicks in it without listening for them itself.
 *
 * @module
 */
import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, useTemplateRef } from 'vue'
import { useClicksWithin } from '../clicks-within.ts'

/**
 * Words on which people have clicked, as the part of the page hears of them.
 */
let heard: string[]

/**
 * Part of a page that hears of the clicks in it, with a link beside it.
 */
const Page = defineComponent({
  setup() {
    const part = useTemplateRef<HTMLElement>('part')
    useClicksWithin(
      () => part.value!,
      ({ target }) => heard.push((target as Element).textContent),
    )
  },
  template: '<div><nav ref="part"><a href="#a">Inside</a></nav><a href="#b">Outside</a></div>',
})

/**
 * Shows the page.
 *
 * @returns The page.
 */
const showPage = (): VueWrapper => mount(Page, { attachTo: document.body })

describe('a part of a page', () => {
  beforeEach(() => {
    heard = []
    vi.useFakeTimers({ toFake: ['setTimeout'] })
  })

  afterEach(() => {
    vi.runAllTimers()
  })

  it('hears of the clicks in it', async () => {
    const page = showPage()
    await page.get('nav a').trigger('click')
    expect(heard).toEqual(['Inside'])
  })

  it('hears of no others', async () => {
    const page = showPage()
    await page.get('div > a').trigger('click')
    expect(heard).toEqual([])
  })

  it('does not listen itself, because a screen reader would call every text in it clickable', () => {
    const { mock } = vi.spyOn(EventTarget.prototype, 'addEventListener')
    const page = showPage()
    expect(mock.contexts).toContain(document)
    expect(mock.contexts).not.toContain(page.get('nav').element)
  })

  it('hears of the click that takes it off the page, and of none after it', async () => {
    const page = showPage()
    const link = page.get<HTMLElement>('nav a').element
    link.addEventListener('click', () => page.unmount())
    link.click()
    expect(heard).toEqual(['Inside'])
    vi.runAllTimers()
    document.body.append(link)
    link.click()
    expect(heard).toEqual(['Inside'])
    link.remove()
  })
})
