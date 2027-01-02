/**
 * Checks the button for more contrast: its HTML, as the manual prescribes it, and that all buttons of a page and of other
 * tabs show the same choice.
 *
 * @module
 */
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'
import { openServerPage } from '../../__tests__/server-pages.ts'
import { forgetColors, readPageColors } from './forgotten-colors.ts'

describe('DbfContrastSwitch', () => {
  afterEach(forgetColors)

  it('shows its words', () => {
    expect(renderExample('<DbfContrastSwitch />')).toBe(
      canonicalize(`
        <label class="toggle-button contrast-switch">
          <input class="toggle-button-control" type="checkbox">
          Mehr Kontrast
        </label>`),
    )
  })

  it('shows a symbol, and its words only to screen readers', () => {
    expect(renderExample('<DbfContrastSwitch hide-label />')).toBe(
      canonicalize(`
        <label class="toggle-button contrast-switch">
          <input class="toggle-button-control" type="checkbox">
          <span class="icon icon-contrast" aria-hidden="true"></span>
          <span class="visually-hidden">Mehr Kontrast</span>
        </label>`),
    )
  })

  it('appears as soon as it knows what people have chosen before', async () => {
    localStorage.setItem('dbf-contrast', 'more')
    const { container, start } = await openServerPage('<DbfContrastSwitch />')
    const button = container.querySelector('label')!
    expect(button.dataset).not.toHaveProperty('hasScript')
    start()
    await nextTick()
    expect(button.dataset).toHaveProperty('hasScript', '')
    expect(button.querySelector('input')!.checked).toBe(true)
    expect(readPageColors()).toEqual({ dbfContrast: 'more' })
  })

  it('switches more contrast on and off at once, for every button of the page', async () => {
    const page = mountExample('<DbfContrastSwitch /><DbfContrastSwitch hide-label />')
    const [button, otherButton] = page.findAll<HTMLInputElement>('input')
    await button!.setValue(true)
    expect(readPageColors()).toEqual({ dbfContrast: 'more' })
    expect(localStorage.getItem('dbf-contrast')).toBe('more')
    expect(otherButton!.element.checked).toBe(true)
    await otherButton!.trigger('keydown', { key: 'Enter' })
    expect(readPageColors()).toEqual({})
    expect(localStorage).toHaveLength(0)
    expect(button!.element.checked).toBe(false)
  })

  it.each(['storage', 'pageshow'])('follows a choice from another page: %s', async (type) => {
    const page = mountExample('<DbfContrastSwitch />')
    localStorage.setItem('dbf-contrast', 'more')
    window.dispatchEvent(new Event(type))
    await nextTick()
    expect(page.get<HTMLInputElement>('input').element.checked).toBe(true)
    expect(readPageColors()).toEqual({ dbfContrast: 'more' })
  })
})
