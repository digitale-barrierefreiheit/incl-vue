/**
 * The sign that shows the name of a symbol. One is enough for a page.
 *
 * @module
 */
import { nameOf } from './symbols.ts'

/**
 * Places where a sign below its symbol would cover what people need next: the next area of an app, or the sentences
 * below a password.
 */
const PLACES_FOR_SIGNS_BESIDE = '.app-areas, .field-password'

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
   * Lets the sign say what holds now, and leave with its symbol. The same name is not written again, because that would
   * be one more change of the page.
   */
  function followSymbol(): void {
    const name = nameOf(named)
    if (!name) hide()
    else if (element.textContent !== name) element.textContent = name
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
    element.textContent = nameOf(symbol)
    element.classList.toggle('tooltip-beside', symbol.closest(PLACES_FOR_SIGNS_BESIDE) !== null)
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
