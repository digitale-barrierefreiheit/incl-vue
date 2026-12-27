/**
 * Checks which controls show only a symbol.
 *
 * @module
 */
import { afterEach, describe, expect, it } from 'vitest'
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
function show(html: string): Element {
  document.body.innerHTML = html
  return document.querySelector('[data-target]')!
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
})
