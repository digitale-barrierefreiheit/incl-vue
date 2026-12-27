/**
 * What people attend to: the symbol under their pointer, or the one with the focus of the keyboard. A tooltip shows the
 * name of that one.
 *
 * @module
 */

/**
 * What people attend to, and what they have dismissed.
 */
export interface Attention {
  /**
   * Notes where the pointer is.
   *
   * @param symbol - Control with only a symbol under the pointer, or `null` if there is none.
   * @returns Whether that is news, and not one more move at the same place.
   */
  pointAt(symbol: HTMLElement | null): boolean
  /**
   * Notes where the focus of the keyboard is.
   *
   * @param symbol - Control with only a symbol that has the focus, or `null` if it shows words.
   */
  focusOn(symbol: HTMLElement | null): void
  /** Notes that the focus has left its element. */
  loseFocus(): void
  /** Notes that people do not want to see the names of these symbols until they come back to them. */
  dismiss(): void
  /**
   * Finds the symbol to which people attend.
   *
   * @returns The control, or `null` if they attend to none.
   */
  findSymbol(): HTMLElement | null
  /**
   * Tells whether people have moved the focus last, and not the pointer.
   *
   * @returns Whether the symbol with the focus comes first.
   */
  isWithFocus(): boolean
}

/**
 * What lies above the page, the uppermost first. As long as it is open, people attend to nothing behind it, and a name
 * from there would cover its text.
 */
const LAYERS = ['.popover:popover-open', 'dialog:modal']

/**
 * Tells whether a control is there and nothing lies above it.
 *
 * @param symbol - Control with only a symbol.
 * @returns Whether people can reach it.
 */
function isWithinReach(symbol: HTMLElement): boolean {
  if (symbol.getClientRects().length === 0) return false
  const layer = LAYERS.find((open) => document.querySelector(open))
  return !layer || symbol.closest(layer) !== null
}

/**
 * Begins to note what people attend to.
 *
 * @returns What they attend to, nothing at first.
 */
export function createAttention(): Attention {
  /**
   * Symbols whose names people have dismissed.
   */
  const dismissed = new WeakSet<HTMLElement>()

  /**
   * Symbol under the pointer.
   */
  let pointed: HTMLElement | null = null

  /**
   * Symbol with the focus of the keyboard.
   */
  let focused: HTMLElement | null = null

  /**
   * Whether the focus has moved last, and not the pointer.
   */
  let hasFocusMovedLast = false

  return {
    pointAt(symbol) {
      if (symbol === pointed && !hasFocusMovedLast) return false
      if (symbol && symbol !== pointed) dismissed.delete(symbol)
      pointed = symbol
      hasFocusMovedLast = false
      return true
    },
    focusOn(symbol) {
      if (symbol) dismissed.delete(symbol)
      focused = symbol
      hasFocusMovedLast = symbol !== null
    },
    loseFocus() {
      focused = null
    },
    dismiss() {
      for (const symbol of [pointed, focused]) if (symbol) dismissed.add(symbol)
    },
    findSymbol() {
      const symbols = hasFocusMovedLast ? [focused, pointed] : [pointed, focused]
      const next = symbols.find(
        (symbol) => symbol && !dismissed.has(symbol) && isWithinReach(symbol),
      )
      return next ?? null
    },
    isWithFocus: () => hasFocusMovedLast,
  }
}
