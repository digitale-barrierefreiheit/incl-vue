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
 * Finds out which groups are open.
 *
 * @param page - Element around the navigation.
 * @returns The titles of the open groups.
 */
function listOpenGroups(page: Element): (string | null)[] {
  return [...page.querySelectorAll('details[open] > summary')].map((title) => title.textContent)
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

/**
 * Clicks on the title of a group and waits until the browser has told that the group has opened or
 * closed.
 *
 * @param group - Group to open or to close.
 */
async function clickTitle(group: HTMLDetailsElement): Promise<void> {
  const hasToggled = new Promise((resolve) =>
    group.addEventListener('toggle', resolve, { once: true }),
  )
  group.querySelector('summary')!.click()
  await hasToggled
  await nextTick()
}

describe('DbfNavigationGroup', () => {
  it('opens when its page opens, and closes no other group', async () => {
    const router = await openRouter('/komponenten')
    const column = await openColumn(router)
    expect(listOpenGroups(column.element.parentElement!)).toEqual(['Komponenten'])
    await router.push('/marke')
    await flushPromises()
    expect(listOpenGroups(column.element.parentElement!)).toEqual(['Marke', 'Komponenten'])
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
    const column = await openColumn(router, 'v-model:open="open"', open)
    expect(listOpenGroups(column.element.parentElement!)).toEqual([])
    await router.push('/komponenten')
    await router.push('/marke')
    await flushPromises()
    expect(listOpenGroups(column.element.parentElement!)).toEqual(['Komponenten'])
    open.value = true
    await nextTick()
    expect(listOpenGroups(column.element.parentElement!)).toEqual(['Marke', 'Komponenten'])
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
})
