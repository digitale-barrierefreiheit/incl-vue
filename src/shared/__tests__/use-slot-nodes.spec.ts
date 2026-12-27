/**
 * Checks how a component adapts itself to what an app puts into its slot.
 *
 * @module
 */
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { createSSRApp, defineComponent, h, nextTick, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { useSlotNodes } from '../use-slot-nodes.ts'

/**
 * List that says how many entries it has got, now and as it was being set up.
 */
const CountedList = defineComponent({
  setup(_props, { slots }) {
    const nodes = useSlotNodes()
    const first = nodes.value.length
    return () => [h('p', `${first}, ${nodes.value.length}`), h('ul', slots.default?.())]
  },
})

describe('useSlotNodes', () => {
  it('reads a slot already while the component is being set up, also on the server', async () => {
    const app = createSSRApp({
      components: { CountedList },
      template: '<CountedList><li>Eins</li><li v-for="number in 2">{{ number }}</li></CountedList>',
    })
    expect(await renderToString(app)).toContain('<p>3, 3</p>')
  })

  it('reads a slot that an app writes with a render function, without any warning of Vue', () => {
    const page = mount({
      render: () => h(CountedList, null, { default: () => [h('li'), h('li')] }),
    })
    expect(page.get('p').text()).toBe('2, 2')
  })

  it('reads nodes that an app passes without a slot', () => {
    const page = mount({ render: () => h(CountedList, null, { default: undefined }) })
    expect(page.get('p').text()).toBe('0, 0')
  })

  it.each([
    [
      'a template',
      { template: '<CountedList><li v-for="entry in entries" :key="entry" /></CountedList>' },
    ],
    ['a render function', undefined],
  ])('follows the slot of %s', async (_means, options) => {
    const entries = ref(['a'])
    const page = mount({
      components: { CountedList },
      setup: () =>
        options
          ? { entries }
          : () => h(CountedList, null, { default: () => entries.value.map(() => h('li')) }),
      ...options,
    })
    expect(page.get('p').text()).toBe('1, 1')
    entries.value = ['a', 'b', 'c']
    await nextTick()
    expect(page.get('p').text()).toBe('1, 3')
    expect(page.findAll('li')).toHaveLength(3)
  })
})
