/**
 * Checks which controls show only a symbol.
 *
 * @module
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { findSymbol, nameOf } from '../symbols.ts'

/**
 * A symbol with its hidden name.
 */
const SYMBOL = '<span class="icon icon-print"></span> <span class="visually-hidden">Drucken</span>'

/**
 * Puts HTML on the page.
 *
 * @param html - HTML with an element that the pointer has reached, marked with `data-target`.
 * @returns That element.
 */
function show(html: string): HTMLElement {
  document.body.innerHTML = html
  return document.querySelector<HTMLElement>('[data-target]')!
}

afterEach(() => document.body.replaceChildren())

describe('findSymbol', () => {
  it.each([
    ['a button', `<button data-target>${SYMBOL}</button>`],
    ['a link', `<a href="/" data-target>${SYMBOL}</a>`],
    ['the label of a choice', `<label data-target><input type="checkbox" />${SYMBOL}</label>`],
  ])('finds %s with only a symbol', (_, html) => {
    const control = show(html)
    expect(findSymbol(control)).toBe(control)
  })

  it('finds the control around what the pointer has reached', () => {
    const symbol = show('<button><span class="icon" data-target></span></button>')
    symbol.insertAdjacentHTML('afterend', '<span class="visually-hidden">Drucken</span>')
    expect(findSymbol(symbol)).toBe(symbol.parentElement)
  })

  it('finds the label around an input that has the focus', () => {
    const input = show(`<label><input type="radio" data-target />${SYMBOL}</label>`)
    expect(findSymbol(input)).toBe(input.parentElement)
  })

  it.each([
    ['a control with words', '<button data-target><span class="icon"></span>Drucken</button>'],
    [
      'a link with words that says more to screen readers',
      '<a data-target>W3C<span class="icon"></span><span class="visually-hidden"> (extern)</span></a>',
    ],
    [
      'a control whose name is empty',
      '<button data-target><span class="icon"></span><span class="visually-hidden"> </span></button>',
    ],
    ['a symbol in a text', `<p data-target>${SYMBOL}</p>`],
  ])('does not find %s', (_, html) => {
    expect(findSymbol(show(html))).toBeNull()
  })

  it('finds nothing where nobody points at an element', () => {
    expect(findSymbol(document)).toBeNull()
    expect(findSymbol(null)).toBeNull()
  })
})

describe('nameOf', () => {
  it('reads the hidden name without the space around it', () => {
    expect(nameOf(show(`<button data-target> ${SYMBOL} </button>`))).toBe('Drucken')
  })

  it('reads a name as it is written, with the number that stands in it', () => {
    const area = show(`
      <a data-target>
        <span class="icon"></span>
        <span class="visually-hidden">Mängel<span>, </span><span>12<span>&nbsp;offen</span></span></span>
      </a>`)
    expect(nameOf(area)).toBe('Mängel, 12\u00a0offen')
  })

  it('reads the name of an area only while people hide it', () => {
    const area = show('<a data-target><span class="icon"></span><span>Berichte</span></a>')
    expect(nameOf(area)).toBe('')
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(1)
    expect(nameOf(area)).toBe('Berichte')
  })

  it('leaves out a second name that nobody sees or hears now', () => {
    const button = show(`<button data-target><span>Nur Symbole zeigen</span>${SYMBOL}</button>`)
    expect(nameOf(button)).toBe('')
    vi.spyOn(button, 'innerText', 'get').mockReturnValue('Drucken')
    expect(nameOf(button)).toBe('Drucken')
  })

  it('has no name for nothing', () => {
    expect(nameOf(null)).toBe('')
  })
})
