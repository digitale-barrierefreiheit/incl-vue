/**
 * Checks the sign that shows the name of a symbol.
 *
 * @module
 */
import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { isPopoverOpen, standInForPopovers } from '../../__tests__/popovers.ts'
import { createNameSign, type NameSign } from '../name-sign.ts'

describe('createNameSign', () => {
  standInForPopovers()

  /**
   * The sign.
   */
  let sign: NameSign

  /**
   * Puts a button with only a symbol on the page.
   *
   * @param name - Name of the button.
   * @param around - Element around it.
   * @returns The button.
   */
  function showSymbol(name: string, around: Element = document.body): HTMLElement {
    const button = around.appendChild(document.createElement('button'))
    button.innerHTML = `<span class="icon"></span><span class="visually-hidden">${name}</span>`
    return button
  }

  beforeEach(() => {
    sign = createNameSign()
  })

  afterEach(() => {
    sign.hide()
    document.body.replaceChildren()
  })

  it('shows the name of a symbol and hides it from screen readers, which know it', () => {
    const print = showSymbol('Drucken')
    sign.show(print)
    expect(isPopoverOpen(sign.element)).toBe(true)
    expect(sign.symbol()).toBe(print)
    expect(document.body.lastElementChild!.outerHTML).toBe(
      '<span class="tooltip" popover="manual" aria-hidden="true">Drucken</span>',
    )
  })

  it('shows one name at a time', () => {
    sign.show(showSymbol('Drucken'))
    const search = showSymbol('Suchen')
    sign.show(search)
    expect(sign.symbol()).toBe(search)
    expect(document.querySelectorAll('.tooltip')).toHaveLength(1)
    expect(sign.element.textContent).toBe('Suchen')
    expect(isPopoverOpen(sign.element)).toBe(true)
  })

  it.each([
    ['a dialog', document.createElement('dialog')],
    ['a popover', Object.assign(document.createElement('div'), { className: 'popover' })],
  ])('stands in %s, above which nothing else of the page would show', (_, layer) => {
    layer.toggleAttribute('open', true)
    layer.toggleAttribute('popover', true)
    document.body.append(layer)
    sign.show(showSymbol('Schließen', layer))
    expect(sign.element.parentElement).toBe(layer)
  })

  it.each(['app-areas', 'field-password'])(
    'stands beside a symbol in .%s, and below every other',
    (name) => {
      const around = document.body.appendChild(document.createElement('div'))
      around.className = name
      sign.show(showSymbol('Berichte', around))
      expect(sign.element.className).toBe('tooltip tooltip-beside')
      sign.show(showSymbol('Drucken'))
      expect(sign.element.className).toBe('tooltip')
    },
  )

  it('leaves', () => {
    sign.show(showSymbol('Drucken'))
    sign.hide()
    expect(isPopoverOpen(sign.element)).toBe(false)
    expect(sign.symbol()).toBeNull()
  })

  it('follows a name that changes', async () => {
    const button = showSymbol('Drucken')
    sign.show(button)
    button.lastElementChild!.textContent = 'Wird gedruckt'
    await flushPromises()
    expect(sign.element.textContent).toBe('Wird gedruckt')
  })

  it.each([
    ['is gone', (button: HTMLElement) => button.remove()],
    ['is hidden', (button: HTMLElement) => button.toggleAttribute('hidden', true)],
    ['shows words', (button: HTMLElement) => button.append('Drucken')],
  ])('leaves as soon as its symbol %s', async (_, change) => {
    const button = showSymbol('Drucken')
    sign.show(button)
    change(button)
    await flushPromises()
    expect(sign.symbol()).toBeNull()
    expect(isPopoverOpen(sign.element)).toBe(false)
  })

  it('takes no notice of a symbol whose name it no longer shows', async () => {
    const button = showSymbol('Drucken')
    sign.show(button)
    sign.hide()
    button.lastElementChild!.textContent = 'Wird gedruckt'
    await flushPromises()
    expect(sign.element.textContent).toBe('Drucken')
  })
})
