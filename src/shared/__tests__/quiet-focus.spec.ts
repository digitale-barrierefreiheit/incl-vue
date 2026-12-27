/**
 * Checks how a row gets the focus that people click.
 *
 * @module
 */
import { mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it } from 'vitest'
import { focusClickedRow } from '../quiet-focus.ts'
import { letBrowserReadFocusOptions } from './focus-options.ts'

describe('focusClickedRow', () => {
  /**
   * Row that people click.
   */
  let row: HTMLLabelElement

  /**
   * Checkbox in the row.
   */
  let checkbox: HTMLInputElement

  beforeEach(() => {
    const list = {
      setup: () => ({ focusClickedRow }),
      template: '<label @click="focusClickedRow"><input type="checkbox" /> Englisch</label>',
    }
    row = mount(list, { attachTo: document.body }).element as HTMLLabelElement
    checkbox = row.control as HTMLInputElement
  })

  it('gives the focus to the checkbox without a ring and without scrolling', () => {
    const focus = letBrowserReadFocusOptions()
    row.click()
    expect(document.activeElement).toBe(checkbox)
    expect(focus).toHaveBeenLastCalledWith({ preventScroll: true, focusVisible: false })
    expect(checkbox.checked).toBe(true)
  })

  it('keeps the ring of people who use the keyboard', () => {
    checkbox.focus()
    const focus = letBrowserReadFocusOptions()
    checkbox.click()
    expect(focus).not.toHaveBeenCalled()
  })

  it('leaves the focus to an older browser, where it would look like one from the keyboard', () => {
    row.click()
    expect(document.activeElement).toBe(document.body)
  })
})
