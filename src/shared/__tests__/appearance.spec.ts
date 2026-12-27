/**
 * Checks which parts of a page come later than the page itself.
 *
 * @module
 */
import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { createSSRApp, defineComponent, h, shallowRef, Suspense } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { comesLater } from '../appearance.ts'

describe('comesLater', () => {
  /**
   * What the parts of the page say about themselves.
   */
  const note = vi.fn()

  /**
   * Part of a page.
   */
  const Part = defineComponent(() => {
    note(comesLater())
    return () => h('p')
  })

  it('tells a part that appears from one that comes with the page', async () => {
    const isShown = shallowRef(false)
    mount(() => [h(Part), isShown.value && h(Part)])
    expect(note).toHaveBeenLastCalledWith(false)
    isShown.value = true
    await flushPromises()
    expect(note).toHaveBeenLastCalledWith(true)
  })

  it('counts HTML from the server as a part of the page, however late its scripts take it over', async () => {
    const Slow = defineComponent(async () => {
      await Promise.resolve()
      return () => h(Part)
    })
    const createPage = (): ReturnType<typeof createSSRApp> =>
      createSSRApp(() => h(Suspense, null, { default: () => h(Slow) }))
    const container = document.createElement('div')
    container.innerHTML = await renderToString(createPage())
    note.mockClear()
    createPage().mount(container)
    expect(note).not.toHaveBeenCalled()
    await flushPromises()
    expect(note).toHaveBeenCalledExactlyOnceWith(false)
  })
})
