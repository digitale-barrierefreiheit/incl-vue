/**
 * Checks the switch for light and dark mode: its HTML, as the manual prescribes it, when the colors change, and that all
 * switches of a page and of other tabs show the same choice.
 *
 * @module
 */
import type { VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { canonicalize, mountExample } from '../../__tests__/examples.ts'
import { openServerPage } from '../../__tests__/server-pages.ts'
import { forgetColors, readPageColors } from './forgotten-colors.ts'

/**
 * HTML of a choice.
 *
 * @param value - Value of the choice.
 * @param icon - Name of its symbol.
 * @param name - Its name.
 * @returns The HTML that the manual prescribes.
 */
function describeChoice(value: string, icon: string, name: string): string {
  return `
    <label class="segment">
      <input class="segment-control" type="radio" value="${value}">
      <span class="icon icon-color-scheme-${icon}" aria-hidden="true"></span>
      <span class="visually-hidden">${name}</span>
    </label>`
}

/**
 * HTML of all three choices.
 */
const CHOICES = [
  describeChoice('light', 'light', 'Hell'),
  describeChoice('auto', 'device', 'Wie dein Gerät'),
  describeChoice('dark', 'dark', 'Dunkel'),
].join('')

/**
 * Finds the chosen radio button of a switch.
 *
 * @param page - Page with switches.
 * @param index - Which of them.
 * @returns Value of the radio button.
 */
function readChoice(page: VueWrapper, index = 0): string | undefined {
  const choices = page.findAll('fieldset')[index]!.findAll<HTMLInputElement>('input')
  return choices.find(({ element }) => element.checked)?.element.value
}

describe('DbfColorSchemeSwitch', () => {
  beforeEach(() => void vi.useFakeTimers())
  afterEach(forgetColors)

  /**
   * Lets time pass until the page shows what has changed meanwhile.
   *
   * @param time - Time in milliseconds.
   */
  async function wait(time: number): Promise<void> {
    await vi.advanceTimersByTimeAsync(time)
  }

  it.each([
    ['its name', '<DbfColorSchemeSwitch />', '<legend>Darstellung</legend>'],
    [
      'its name only to screen readers',
      '<DbfColorSchemeSwitch legend="Farben" hide-legend />',
      '<legend class="visually-hidden">Farben</legend>',
    ],
  ])('shows three symbols and %s', (_, template, legend) => {
    const names = / name="[^"]*"/g
    expect(canonicalize(mountExample(template).html({ raw: true }).replaceAll(names, ''))).toBe(
      canonicalize(`
        <fieldset class="segmented-button color-scheme-switch" role="radiogroup">
          ${legend}${CHOICES}
        </fieldset>`),
    )
  })

  it('appears as soon as it knows what people have chosen before', async () => {
    localStorage.setItem('dbf-color-scheme', 'dark')
    const { container, start } = await openServerPage('<DbfColorSchemeSwitch />')
    const fieldset = container.querySelector('fieldset')!
    expect(fieldset.dataset).not.toHaveProperty('hasScript')
    expect(container.querySelector<HTMLInputElement>('input:checked')?.value).toBe('auto')
    start()
    await nextTick()
    expect(fieldset.dataset).toHaveProperty('hasScript', '')
    expect(container.querySelector<HTMLInputElement>('input[value="dark"]')?.checked).toBe(true)
  })

  it('changes the colors at once, and the browser keeps the choice', async () => {
    const page = mountExample('<DbfColorSchemeSwitch />')
    await page.get('[value="dark"]').setValue()
    await wait(0)
    expect(readPageColors()).toEqual({ dbfColorScheme: 'dark' })
    expect(localStorage.getItem('dbf-color-scheme')).toBe('dark')
    await wait(500)
    await page.get('[value="auto"]').setValue()
    await wait(0)
    expect(readPageColors()).toEqual({})
    expect(localStorage).toHaveLength(0)
  })

  it('lets half a second pass between two changes, so that nothing flashes', async () => {
    const page = mountExample('<DbfColorSchemeSwitch />')
    await page.get('[value="dark"]').setValue()
    await wait(100)
    await page.get('[value="light"]').setValue()
    await wait(399)
    expect(readChoice(page)).toBe('light')
    expect(readPageColors()).toEqual({ dbfColorScheme: 'dark' })
    await wait(1)
    expect(readPageColors()).toEqual({ dbfColorScheme: 'light' })
  })

  it('waits with arrow keys until all of them have rested', async () => {
    const page = mountExample('<DbfColorSchemeSwitch />')
    const [light, auto, dark] = page.findAll('input')
    await auto!.trigger('keydown', { key: 'ArrowRight', code: 'ArrowRight' })
    await auto!.trigger('keydown', { key: 'ArrowDown', code: 'ArrowDown' })
    await dark!.setValue()
    await light!.setValue()
    await wait(1000)
    expect(readPageColors()).toEqual({})
    await light!.trigger('keyup', { key: 'Shift', code: 'ShiftLeft' })
    await light!.trigger('keyup', { key: 'ArrowRight', code: 'ArrowRight' })
    await wait(1000)
    expect(readPageColors()).toEqual({})
    await light!.trigger('keyup', { key: 'ArrowDown', code: 'ArrowDown' })
    await wait(299)
    expect(readPageColors()).toEqual({})
    await wait(1)
    expect(readPageColors()).toEqual({ dbfColorScheme: 'light' })
  })

  it('waits again when another arrow key follows', async () => {
    const page = mountExample('<DbfColorSchemeSwitch />')
    const [, auto, dark] = page.findAll('input')
    await auto!.trigger('keydown', { key: 'ArrowRight', code: 'ArrowRight' })
    await dark!.setValue()
    await dark!.trigger('keyup', { key: 'ArrowRight', code: 'ArrowRight' })
    await wait(200)
    await dark!.trigger('keydown', { key: 'ArrowRight', code: 'ArrowRight' })
    await wait(1000)
    expect(readPageColors()).toEqual({})
  })

  it('does not wait for a key that people release somewhere else', async () => {
    const page = mountExample('<DbfColorSchemeSwitch /><a href="#weiter">Weiter</a>')
    const [, auto, dark] = page.findAll('input')
    await auto!.trigger('keydown', { key: 'ArrowRight', code: 'ArrowRight' })
    await auto!.trigger('focusout', { relatedTarget: dark!.element })
    await dark!.setValue()
    await wait(1000)
    expect(readPageColors()).toEqual({})
    await dark!.trigger('focusout', { relatedTarget: page.get('a').element })
    await wait(300)
    expect(readPageColors()).toEqual({ dbfColorScheme: 'dark' })
  })

  it('shows the same choice as every other switch of the page', async () => {
    const page = mountExample('<DbfColorSchemeSwitch /><DbfColorSchemeSwitch />')
    const names = page.findAll('input').map((input) => input.attributes('name'))
    expect(new Set(names).size).toBe(2)
    await page.get('[value="dark"]').setValue()
    expect([readChoice(page, 0), readChoice(page, 1)]).toEqual(['dark', 'dark'])
  })

  it.each(['storage', 'pageshow'])('follows a choice from another page: %s', async (type) => {
    const page = mountExample('<DbfColorSchemeSwitch />')
    localStorage.setItem('dbf-color-scheme', 'light')
    window.dispatchEvent(new Event(type))
    await wait(0)
    expect(readChoice(page)).toBe('light')
    expect(readPageColors()).toEqual({ dbfColorScheme: 'light' })
  })

  it('keeps a choice of people who leave the page at once', async () => {
    const page = mountExample('<DbfColorSchemeSwitch />')
    await page.get('[value="dark"]').setValue()
    await wait(0)
    await page.get('[value="light"]').setValue()
    window.dispatchEvent(new Event('pagehide'))
    expect(localStorage.getItem('dbf-color-scheme')).toBe('light')
  })

  it('does not wait for a key either that people held while it left the page', async () => {
    const page = mountExample('<DbfColorSchemeSwitch />')
    await page.get('input').trigger('keydown', { key: 'ArrowRight', code: 'ArrowRight' })
    page.unmount()
    await mountExample('<DbfColorSchemeSwitch />').get('[value="dark"]').setValue()
    await wait(0)
    expect(readPageColors()).toEqual({ dbfColorScheme: 'dark' })
  })

  it('leaves the page alone once it has left', () => {
    mountExample('<DbfColorSchemeSwitch />').unmount()
    localStorage.setItem('dbf-color-scheme', 'dark')
    window.dispatchEvent(new Event('storage'))
    vi.runAllTimers()
    expect(readPageColors()).toEqual({})
  })
})
