/**
 * Checks what opens and closes a group of links.
 *
 * @module
 */
import { flushPromises, type VueWrapper } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { nextTick, ref } from 'vue'
import type { Router } from 'vue-router'
import { mountExample } from '../../__tests__/examples.ts'
import { openRouter } from '../../__tests__/routers.ts'
import { openServerPage } from '../../__tests__/server-pages.ts'
import { expectWarning } from '../../__tests__/warnings.ts'
import { clickTitle, listOpenGroups } from './groups.ts'

/**
 * Column with two groups, of which the first one may have a model.
 *
 * @param model - Attribute with the model of the first group.
 * @returns The template.
 */
function writeColumn(model = ''): string {
  return `
    <DbfNavigation label="Kapitel">
      <DbfNavigationGroup title="Marke" ${model}>
        <DbfNavigationLink to="/marke">Alles</DbfNavigationLink>
      </DbfNavigationGroup>
      <DbfNavigationGroup title="Komponenten">
        <DbfNavigationLink to="/komponenten">Alles</DbfNavigationLink>
      </DbfNavigationGroup>
    </DbfNavigation>`
}

/**
 * Shows the column in an app that has already opened a page.
 *
 * @param router - Router of the app.
 * @param model - Attribute with the model of the first group.
 * @param open - Whether the first group is open, for its model.
 * @returns The mounted column.
 */
async function openColumn(router: Router, model?: string, open = ref(false)): Promise<VueWrapper> {
  const column = mountExample(writeColumn(model), { open }, [router])
  await flushPromises()
  return column
}

describe('DbfNavigationGroup', () => {
  it('opens when its page opens, and closes no other group', async () => {
    const router = await openRouter('/komponenten')
    await openColumn(router)
    expect(listOpenGroups()).toEqual(['Komponenten'])
    await router.push('/marke')
    await flushPromises()
    expect(listOpenGroups()).toEqual(['Marke', 'Komponenten'])
  })

  it('opens again with another of its pages, although someone has closed it', async () => {
    const router = await openRouter('/marke')
    const column = await openColumn(router)
    await clickTitle(column.get('details').element)
    await router.push('/marke?ansicht=liste#logo')
    await flushPromises()
    expect(listOpenGroups()).toEqual([])
    await router.push('/marke/logo')
    await flushPromises()
    expect(listOpenGroups()).toEqual(['Marke'])
  })

  it('closes with a click, although it holds the current page, and keeps its mark', async () => {
    const column = await openColumn(await openRouter('/komponenten'))
    const group = column.findAll('details')[1]!
    await clickTitle(group.element)
    expect(group.element.open).toBe(false)
    expect(group.get('summary').attributes('aria-current')).toBe('true')
    await clickTitle(group.element)
    expect(group.element.open).toBe(true)
  })

  it('leaves it to the app whether it is open, as soon as the app has a model for it', async () => {
    const open = ref(false)
    const router = await openRouter('/marke')
    await openColumn(router, 'v-model:open="open"', open)
    expect(listOpenGroups()).toEqual([])
    await router.push('/komponenten')
    await router.push('/marke')
    await flushPromises()
    expect(listOpenGroups()).toEqual(['Komponenten'])
    open.value = true
    await nextTick()
    expect(listOpenGroups()).toEqual(['Marke', 'Komponenten'])
  })

  it('tells its model when someone opens it', async () => {
    const open = ref(false)
    const column = await openColumn(await openRouter('/'), 'v-model:open="open"', open)
    await clickTitle(column.get('details').element)
    expect(open.value).toBe(true)
  })

  it('stays as someone has left it before the scripts of the page have arrived', async () => {
    const router = await openRouter('/komponenten')
    const { container, start } = await openServerPage(writeColumn(), {}, [router])
    const [first, second] = container.querySelectorAll('details')
    first!.open = true
    second!.open = false
    start()
    await flushPromises()
    expect(listOpenGroups(container)).toEqual(['Marke'])
  })

  it('tells the developer that a list cannot hold it', () => {
    mountExample(`
      <DbfNavigation label="Kapitel">
        <DbfNavigationList>
          <DbfNavigationGroup title="Marke">
            <DbfNavigationLink to="/marke">Alles</DbfNavigationLink>
          </DbfNavigationGroup>
        </DbfNavigationList>
      </DbfNavigation>`)
    expectWarning('A group stands beside a list, not in it')
  })
})
