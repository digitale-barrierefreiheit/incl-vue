/**
 * The sign that shows the name of a symbol. One is enough for a page.
 *
 * @module
 */
import { findSymbol, nameOf } from './symbols.ts'

/**
 * Sign with the name of a symbol.
 */
export interface NameSign {
  /** The sign itself. */
  element: HTMLElement
  /**
   * Shows the name of a symbol, and follows it as long as the sign is open.
   *
   * @param symbol - Control with only a symbol.
   */
  show(symbol: HTMLElement): void
  /** Lets the sign go. */
  hide(): void
  /**
   * Tells which symbol the sign names.
   *
   * @returns The control, or `null` while the sign is closed.
   */
  symbol(): HTMLElement | null
}

/**
 * Creates the element of a sign. Screen readers know the name already, so they learn nothing about it.
 *
 * @returns The element, which stands nowhere yet.
 */
function createElement(): HTMLElement {
  const element = document.createElement('span')
  element.className = 'tooltip'
  element.popover = 'manual'
  element.setAttribute('aria-hidden', 'true')
  return element
}

/**
 * Creates a sign.
 *
 * @returns The sign, which is still closed.
 */
export function createNameSign(): NameSign {
  /**
   * The sign itself.
   */
  const element = createElement()

  /**
   * What watches the page while the sign is open: the name may change, and the symbol may leave.
   */
  const changes = new MutationObserver(followSymbol)

  /**
   * Symbol that the sign names.
   */
  let named: HTMLElement | null = null

  /**
   * Writes the name of the symbol on the sign. The same name is not written again, because that would be one more
   * change of the page.
   *
   * @param symbol - Control with only a symbol.
   */
  function writeName(symbol: HTMLElement): void {
    const name = nameOf(symbol)
    if (element.textContent !== name) element.textContent = name
  }

  /**
   * Lets the sign say what holds now, and leave with its symbol.
   */
  function followSymbol(): void {
    const symbol = findSymbol(named)
    if (symbol && symbol.getClientRects().length > 0) writeName(symbol)
    else hide()
  }

  /**
   * Lets the sign go.
   */
  function hide(): void {
    changes.disconnect()
    if (named) element.hidePopover()
    named = null
  }

  /**
   * Shows the name of a symbol. In a dialog or a popover the sign stands inside, because the pointer reaches nothing
   * else while one is open.
   *
   * @param symbol - Control with only a symbol.
   */
  function show(symbol: HTMLElement): void {
    hide()
    named = symbol
    writeName(symbol)
    const layer = symbol.closest('dialog, [popover]') ?? document.body
    layer.append(element)
    element.showPopover({ source: symbol })
    changes.observe(document, {
      attributes: true,
      characterData: true,
      childList: true,
      subtree: true,
    })
  }

  return { element, show, hide, symbol: () => named }
}
