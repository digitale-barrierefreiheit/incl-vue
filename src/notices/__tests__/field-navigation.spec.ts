/**
 * Checks what comes into view and where the focus goes when people follow a link of an error summary.
 *
 * @module
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { goToField } from '../field-navigation.ts'

describe('goToField', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div class="field"><label for="email">E-Mail-Adresse</label><input id="email"></div>
      <fieldset class="field-group">
        <input id="vorstand" type="radio">
        <input id="versammlung" type="radio">
      </fieldset>
      <button id="ohne-feld">Senden</button>`
  })

  afterEach(() => {
    document.body.innerHTML = ''
  })

  /**
   * Finds an element of the page.
   *
   * @param selector - Selector of the element.
   * @returns The element.
   */
  function find<Found extends HTMLElement>(selector: string): Found {
    return document.querySelector<Found>(selector)!
  }

  /**
   * Places a control in the window.
   *
   * @param selector - Selector of the control.
   * @param top - Distance to the upper edge of the window.
   * @param height - Height of the control.
   */
  function place(selector: string, top: number, height: number): void {
    vi.spyOn(find(selector), 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, top, 0, height),
    )
  }

  it('shows the field from its label on and moves the focus to its control', () => {
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView')
    const focus = vi.spyOn(find('#email'), 'focus')
    expect(goToField('email')).toBe(true)
    expect(scrollIntoView.mock.contexts).toEqual([find('.field')])
    expect(document.activeElement).toBe(find('#email'))
    expect(focus).toHaveBeenCalledExactlyOnceWith({ preventScroll: true, focusVisible: true })
  })

  it('goes to the first available control of a group if the named one is not available any more', () => {
    find<HTMLInputElement>('#vorstand').disabled = true
    expect(goToField('vorstand')).toBe(true)
    expect(document.activeElement).toBe(find('#versammlung'))
  })

  it('goes to a control that stands in no field', () => {
    expect(goToField('ohne-feld')).toBe(true)
    expect(document.activeElement).toBe(find('#ohne-feld'))
  })

  it('says if nothing can take the focus', () => {
    find<HTMLInputElement>('#email').disabled = true
    expect(goToField('email')).toBe(false)
    expect(goToField('telefon')).toBe(false)
  })

  it('brings the control into view if the window is too low for the whole field', () => {
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView')
    place('#email', window.innerHeight, 44)
    goToField('email')
    expect(scrollIntoView.mock.contexts).toEqual([find('.field'), find('#email')])
    expect(scrollIntoView).toHaveBeenLastCalledWith({ block: 'nearest' })
  })

  it('is content with the beginning of a control that is higher than the window', () => {
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView')
    place('#email', window.innerHeight / 2, 2 * window.innerHeight)
    goToField('email')
    expect(scrollIntoView).toHaveBeenCalledOnce()
  })
})
