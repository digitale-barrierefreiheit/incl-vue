/**
 * Checks popovers: their HTML, as the manual prescribes it, how they open and close, and what the app learns about it.
 *
 * @module
 */
import { flushPromises, type VueWrapper } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick, ref } from 'vue'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'
import { isPopoverOpen, standInForPopovers } from '../../__tests__/popovers.ts'
import { openServerPage } from '../../__tests__/server-pages.ts'
import { expectWarning } from '../../__tests__/warnings.ts'

describe('DbfPopover', () => {
  standInForPopovers()

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] })
  })

  /**
   * Finds the button of the popover in an example.
   *
   * @param example - Example with a popover.
   * @returns The button.
   */
  function findButton(example: VueWrapper): HTMLElement {
    return example.get<HTMLElement>('.popover-button').element
  }

  /**
   * Finds the surface of the popover in an example.
   *
   * @param example - Example with a popover.
   * @returns The surface.
   */
  function findSurface(example: VueWrapper): HTMLElement {
    return example.get<HTMLElement>('.popover').element
  }

  /**
   * Clicks on an element.
   *
   * @param element - Element on the page.
   * @param detail - How often the pointer has clicked, or 0 for a key.
   */
  function click(element: Element, detail = 1): void {
    element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail }))
  }

  it('is a button and right behind it a surface, a group with the name of the button', () => {
    expect(
      renderExample(
        `<DbfPopover label="Untertitel einstellen">
          <DbfSwitch v-model="hasDarkSurface" show-check-mark name="untertitel-dunkel">Dunkle Fläche hinter den Untertiteln</DbfSwitch>
        </DbfPopover>`,
        { hasDarkSurface: ref(true) },
      ),
    ).toBe(
      canonicalize(`
        <button class="button-secondary popover-button" type="button" id="untertitel-button" popovertarget="untertitel">Untertitel einstellen</button>
        <div class="popover" id="untertitel" popover="" role="group" aria-labelledby="untertitel-button">
          <label class="switch switch-with-check-mark">
            <input class="switch-control" type="checkbox" role="switch" name="untertitel-dunkel">
            Dunkle Fläche hinter den Untertiteln
          </label>
          <button class="button-secondary popover-close" type="button" popovertarget="untertitel" popovertargetaction="hide"> Schließen </button>
        </div>`),
    )
  })

  it('connects both buttons with the surface', () => {
    const example = mountExample('<DbfPopover label="Ansicht">Text</DbfPopover>')
    const { id } = findSurface(example)
    expect(findButton(example).getAttribute('popovertarget')).toBe(id)
    expect(example.get('.popover-close').attributes('popovertarget')).toBe(id)
  })

  it('has a quiet button and a label with more than text if the app wants it', () => {
    const example = mountExample(`
      <DbfPopover variant="quiet" id="help" aria-describedby="note">
        <template #label><span lang="en">Captions</span></template>
        Text
      </DbfPopover>`)
    const button = findButton(example)
    expect([...button.classList]).toEqual(['popover-button', 'button-quiet'])
    expect(button.innerHTML).toBe('<span lang="en">Captions</span>')
    expect(button.getAttribute('aria-describedby')).toBe('note')
    expect(button.id).toBe('help')
    expect(findSurface(example).getAttribute('aria-labelledby')).toBe('help')
  })

  it('warns if nothing names its button', () => {
    mountExample('<DbfPopover>Text</DbfPopover>')
    expectWarning('A popover needs a `label`, as a prop or as a slot.')
  })

  it('tells the app when people open and close it', async () => {
    const isOpen = ref(false)
    const example = mountExample(
      '<DbfPopover v-model:open="isOpen" label="Ansicht">Text</DbfPopover>',
      { isOpen },
    )
    click(findButton(example), 0)
    await flushPromises()
    expect(isOpen.value).toBe(true)
    click(findButton(example), 0)
    await flushPromises()
    expect(isOpen.value).toBe(false)
  })

  it('opens and closes for the app', async () => {
    const isOpen = ref(true)
    const example = mountExample(
      '<DbfPopover v-model:open="isOpen" label="Ansicht">Text</DbfPopover>',
      { isOpen },
    )
    const surface = findSurface(example)
    expect(isPopoverOpen(surface)).toBe(true)
    isOpen.value = false
    await nextTick()
    expect(isPopoverOpen(surface)).toBe(false)
    isOpen.value = true
    await nextTick()
    expect(isPopoverOpen(surface)).toBe(true)
  })

  it.each([
    ['without a model', ''],
    ['with a model', 'v-model:open="isOpen"'],
  ])(
    'stays open if people have opened it before the scripts have arrived, %s',
    async (_kind, model) => {
      const isOpen = ref(false)
      const { container, start } = await openServerPage(
        `<DbfPopover ${model} label="Ansicht">Text</DbfPopover>`,
        { isOpen },
      )
      const surface = container.querySelector<HTMLElement>('.popover')!
      surface.showPopover()
      await start()
      expect(isPopoverOpen(surface)).toBe(true)
      expect(isOpen.value).toBe(model !== '')
      container.querySelector<HTMLElement>('.popover-button')!.click()
      await flushPromises()
      expect(isPopoverOpen(surface)).toBe(false)
      expect(isOpen.value).toBe(false)
    },
  )

  it('tells the app that it has closed when the app leaves its page and keeps it for later', async () => {
    const isThere = ref(true)
    const isOpen = ref(true)
    mountExample(
      `<KeepAlive>
         <DbfPopover v-if="isThere" v-model:open="isOpen" label="Hilfe">Ein Satz</DbfPopover>
       </KeepAlive>`,
      { isThere, isOpen },
    )
    await flushPromises()
    isThere.value = false
    await nextTick()
    expect(isOpen.value).toBe(false)
  })

  it('asks nothing of the browser as long as it is closed', () => {
    const hide = vi.spyOn(HTMLElement.prototype, 'hidePopover')
    mountExample('<DbfPopover label="Ansicht">Text</DbfPopover>')
    expect(hide).not.toHaveBeenCalled()
  })

  it('stays open while the focus goes to what is around it, as after a click on its words', () => {
    const example = mountExample(
      `<main id="content" tabindex="-1">
        <DbfPopover label="Ansicht"><p>Eine Erklärung</p></DbfPopover>
      </main>`,
    )
    findSurface(example).showPopover()
    example.get<HTMLElement>('#content').element.focus()
    expect(isPopoverOpen(findSurface(example))).toBe(true)
  })

  it('closes as soon as the focus leaves its button and its surface', () => {
    const example = mountExample(
      '<DbfPopover label="Ansicht"><a href="/">Mehr</a></DbfPopover><button id="next">Danach</button>',
    )
    const surface = findSurface(example)
    findButton(example).focus()
    click(findButton(example))
    example.get<HTMLElement>('a').element.focus()
    findButton(example).focus()
    expect(isPopoverOpen(surface)).toBe(true)
    example.get<HTMLElement>('#next').element.focus()
    expect(isPopoverOpen(surface)).toBe(false)
  })

  it('opens once with a double click and closes once', () => {
    const example = mountExample('<DbfPopover label="Ansicht">Text</DbfPopover>')
    const surface = findSurface(example)
    click(findButton(example))
    click(findButton(example), 2)
    expect(isPopoverOpen(surface)).toBe(true)
    vi.advanceTimersByTime(500)
    click(findButton(example))
    expect(isPopoverOpen(surface)).toBe(false)
    vi.advanceTimersByTime(499)
    click(findButton(example), 2)
    expect(isPopoverOpen(surface)).toBe(false)
    vi.advanceTimersByTime(1)
    click(findButton(example))
    expect(isPopoverOpen(surface)).toBe(true)
  })

  it('opens again at once after people have closed it with the Escape key', () => {
    const example = mountExample('<DbfPopover label="Ansicht">Text</DbfPopover>')
    const surface = findSurface(example)
    click(findButton(example))
    surface.hidePopover()
    click(findButton(example))
    expect(isPopoverOpen(surface)).toBe(true)
  })

  it('lets every click in it count', () => {
    const press = vi.fn()
    const example = mountExample(
      '<DbfPopover label="Ansicht"><button id="setting" @click="press">Groß</button></DbfPopover>',
      { press },
    )
    click(findButton(example))
    vi.advanceTimersByTime(500)
    click(example.get('#setting').element)
    click(example.get('#setting').element, 2)
    expect(press).toHaveBeenCalledTimes(2)
  })

  it('lets an Enter key that people hold open or close it only once', () => {
    const example = mountExample('<DbfPopover label="Ansicht">Text</DbfPopover>')
    const key = { key: 'Enter', repeat: true, bubbles: true, cancelable: true }
    for (const button of [findButton(example), example.get('.popover-close').element])
      expect(button.dispatchEvent(new KeyboardEvent('keydown', key))).toBe(false)
  })

  it('leaves nothing behind when it leaves the page while it is open', () => {
    const example = mountExample('<DbfPopover label="Ansicht">Text</DbfPopover>')
    const surface = findSurface(example)
    click(findButton(example))
    const hide = vi.spyOn(surface, 'hidePopover')
    example.unmount()
    const link = document.body.appendChild(document.createElement('button'))
    link.focus()
    expect(hide).not.toHaveBeenCalled()
    link.remove()
  })
})
