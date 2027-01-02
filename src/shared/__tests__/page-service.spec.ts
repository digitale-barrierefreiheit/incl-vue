/**
 * Checks that something goes on once for a whole page, as long as a component needs it.
 *
 * @module
 */
import { mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, nextTick, type Component } from 'vue'
import { createPageService } from '../page-service.ts'

describe('createPageService', () => {
  /**
   * What ends the service.
   */
  const end = vi.fn<() => void>()

  /**
   * What begins with it.
   */
  const begin = vi.fn<() => () => void>(() => end)

  /**
   * Component that needs it.
   */
  let User: Component

  beforeEach(() => {
    vi.clearAllMocks()
    const needService = createPageService(begin)
    User = defineComponent(() => {
      needService()
      return () => null
    })
  })

  it('begins with the first component and ends with the last one', () => {
    const users = [mount(User), mount(User)]
    expect(begin).toHaveBeenCalledOnce()
    users[0]!.unmount()
    expect(end).not.toHaveBeenCalled()
    users[1]!.unmount()
    expect(end).toHaveBeenCalledOnce()
  })

  it('begins anew after its end', () => {
    mount(User).unmount()
    mount(User)
    expect(begin).toHaveBeenCalledTimes(2)
  })

  it('goes on when one component takes the place of another', async () => {
    const page = mount(
      {
        components: { User },
        props: ['hasOther'],
        template: '<User v-if="hasOther" /><div v-else><User /></div>',
      },
      { props: { hasOther: false } },
    )
    await page.setProps({ hasOther: true })
    await nextTick()
    expect(begin).toHaveBeenCalledOnce()
    expect(end).not.toHaveBeenCalled()
  })
})
