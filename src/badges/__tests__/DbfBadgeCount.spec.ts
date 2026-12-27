/**
 * Checks badges with a number: their HTML, as the manual prescribes it, and what happens when nothing is left.
 *
 * @module
 */
import { flushPromises } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { nextTick, ref } from 'vue'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'
import { openRouter } from '../../__tests__/routers.ts'

/**
 * Entry of a navigation with the number of unread messages.
 */
const ENTRY =
  '<a href="/nachrichten">Nachrichten<DbfBadgeCount :count="unread" hidden-text="neue" /></a>'

describe('DbfBadgeCount', () => {
  it('stands right behind the name, and says to screen readers what the number counts', () => {
    expect(renderExample(ENTRY, { unread: 3 })).toBe(
      canonicalize(`
        <a href="/nachrichten">Nachrichten<span
          class="badge-separator">, </span><span
          class="badge-count">3<span
          class="visually-hidden">&nbsp;neue</span></span></a>`),
    )
  })

  it('is dark blue instead of yellow if the app wants it', () => {
    const count = mountExample('<DbfBadgeCount :count="1" hidden-text="neuer" quiet />')
    expect(count.get('.badge-count').classes()).toEqual(['badge-count', 'badge-count-quiet'])
  })

  it('shows nothing, not even a comma, if there is nothing to count', () => {
    expect(renderExample(ENTRY, { unread: 0 })).toBe(
      canonicalize('<a href="/nachrichten">Nachrichten</a>'),
    )
  })

  it('leaves its place free as soon as nothing is left, so that nothing moves while people read', async () => {
    const unread = ref(1)
    const entry = mountExample(ENTRY, { unread })
    unread.value = 0
    await nextTick()
    expect(entry.get('.badge-count').element.matches(':empty')).toBe(true)
    expect(entry.find('.badge-separator').exists()).toBe(true)
    unread.value = 2
    await nextTick()
    expect(entry.text()).toContain('2')
  })

  it('gives its place away as soon as people open another page', async () => {
    const unread = ref(1)
    const router = await openRouter('/nachrichten')
    const entry = mountExample(ENTRY, { unread }, [router])
    unread.value = 0
    await nextTick()
    await router.push('/nachrichten?seite=2')
    expect(entry.find('.badge-count').exists()).toBe(true)
    await router.push('/termine')
    await flushPromises()
    expect(entry.text()).toBe('Nachrichten')
    expect(entry.find('.badge-separator').exists()).toBe(false)
  })
})
