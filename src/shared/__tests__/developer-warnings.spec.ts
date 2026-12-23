/**
 * Checks when developers are told about a wrong use of a component.
 *
 * @module
 */
import { mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it } from 'vitest'
import { createSSRApp, defineComponent, nextTick, ref, type Component } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { expectWarning } from '../../__tests__/warnings.ts'
import { warnWhen } from '../developer-warnings.ts'

/**
 * What the component says about a wrong use.
 */
const MESSAGE = 'A field needs a `label`.'

/**
 * Label with which an app uses the component.
 */
const label = ref('')

/**
 * Creates a component that shows its label.
 *
 * @param isWrong - Tells whether the use of the component is wrong.
 * @returns The component.
 */
function defineField(isWrong: () => boolean): Component {
  return defineComponent({
    setup() {
      warnWhen(isWrong, MESSAGE)
      return () => label.value
    },
  })
}

beforeEach(() => {
  label.value = ''
})

describe('warnWhen', () => {
  it('warns once, however often the component changes while its use stays wrong', async () => {
    mount(defineField(() => label.value.trim() === ''))
    expectWarning(MESSAGE)
    label.value = ' '
    await nextTick()
    expect(console.warn).not.toHaveBeenCalled()
  })

  it('warns again when the use becomes wrong again', async () => {
    mount(defineField(() => label.value === ''))
    expectWarning(MESSAGE)
    label.value = 'Name'
    await nextTick()
    expect(console.warn).not.toHaveBeenCalled()
    label.value = ''
    await nextTick()
    expectWarning(MESSAGE)
  })

  it('looks at the page as a change has left it', async () => {
    const isOutdated = (): boolean => document.body.textContent !== label.value
    mount(defineField(isOutdated), { attachTo: document.body })
    label.value = 'Name'
    await nextTick()
    expect(document.body.textContent).toBe('Name')
    expect(console.warn).not.toHaveBeenCalled()
  })

  it('stays silent on the server, because the browser warns anyway', async () => {
    await renderToString(createSSRApp(defineField(() => true)))
    expect(console.warn).not.toHaveBeenCalled()
  })
})
