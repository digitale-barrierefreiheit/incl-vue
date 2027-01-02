/**
 * The tooltips of a page: which name shows at which moment. The rules are those of the script that the manual shows
 * for websites without Vue.
 *
 * @module
 */
import { createAttention } from './attention.ts'
import { createNameSign } from './name-sign.ts'
import { findSymbol } from './symbols.ts'

/**
 * Time in milliseconds for which a pointer has to rest on a symbol. One that only passes shows no name.
 */
const RESTING_TIME = 300

/**
 * Lets every control of the page that shows only a symbol show its name.
 *
 * @returns A function that ends this.
 */
export function beginTooltips(): () => void {
  /**
   * The one sign of the page.
   */
  const sign = createNameSign()

  /**
   * What people attend to.
   */
  const attention = createAttention()

  /**
   * What ends all listening.
   */
  const end = new AbortController()

  /**
   * Time until the next change of the sign.
   */
  let wait: ReturnType<typeof setTimeout> | undefined

  /**
   * Whether people have pressed a key last, and not clicked.
   */
  let usesKeys = false

  /**
   * Lets the sign name the symbol to which people attend, or none.
   */
  function changeSign(): void {
    const symbol = attention.findSymbol()
    if (symbol === sign.symbol()) return
    if (symbol) sign.show(symbol)
    else sign.hide()
  }

  /**
   * Changes the sign after a time, unless something else happens before.
   *
   * @param time - Time in milliseconds.
   */
  function changeSignAfter(time: number): void {
    clearTimeout(wait)
    wait = setTimeout(changeSign, time)
  }

  /**
   * Follows the pointer. It may rest on the sign too if somebody moves it there. If the sign opens under it or the page
   * moves under it, browsers only report `pointerover`.
   *
   * @param event - Move of the pointer, which may also leave the window.
   */
  function followPointer({ target, type, pointerType }: PointerEvent): void {
    const isOnSign = target === sign.element
    if (isOnSign && type === 'pointerover') return
    const symbol = isOnSign ? sign.symbol() : findSymbol(target)
    const isNews = attention.pointAt(
      pointerType === 'touch' ? null : symbol,
      type === 'pointermove',
    )
    if (isNews) changeSignAfter(symbol && sign.symbol() ? 0 : RESTING_TIME)
  }

  /**
   * Notes how people use the page. When an arrow key leads to the next radio button, Safari does not say that the focus
   * is to be seen there.
   *
   * @param press - Key or click.
   */
  function noteKeyOrClick(press: Event): void {
    usesKeys = press.type === 'keydown'
  }

  /**
   * Lets the sign name a symbol with the focus at once.
   *
   * @param symbol - Control with only a symbol, or `null` if the focus is somewhere else.
   */
  function nameFocused(symbol: HTMLElement | null): void {
    attention.focusOn(symbol)
    changeSignAfter(0)
  }

  /**
   * Follows the focus, if people see where it is.
   *
   * @param event - Focus that comes to an element.
   */
  function followFocus({ target }: FocusEvent): void {
    const isByKey = usesKeys || (target as Element).matches(':focus-visible')
    nameFocused(isByKey ? findSymbol(target) : null)
  }

  /**
   * Names the symbol with the focus if a key has just hidden its name, such as together with those of all areas.
   */
  function followHiddenName(): void {
    if (usesKeys && !attention.isFocusOnSymbol()) nameFocused(findSymbol(document.activeElement))
  }

  /**
   * Notes that the focus leaves its element. A sign to which nobody attends any more goes at once: an Escape key that
   * follows on the heels of the focus is for the dialog, and no longer for the sign.
   */
  function leaveFocus(): void {
    attention.loseFocus()
    changeSignAfter(0)
    if (!attention.findSymbol()) sign.hide()
  }

  /**
   * Closes the sign at once until people come back to its symbol. A second press on the Escape key is no longer for it.
   */
  function dismissName(): void {
    attention.dismiss()
    sign.hide()
  }

  /**
   * Closes the sign when people click on it, because it may cover another control. The focus stays where it is, such as
   * in a text.
   *
   * @param press - Press of the pointer.
   */
  function dismissByClick(press: MouseEvent): void {
    if (press.target !== sign.element) return
    press.preventDefault()
    dismissName()
  }

  /**
   * Closes the sign with the Escape key, and not the dialog in which it stands. Where a browser draws no sign, the key
   * does what it always does.
   *
   * @param press - Key that people press.
   */
  function dismissByKey(press: KeyboardEvent): void {
    if (press.key !== 'Escape' || !isVisible()) return
    press.preventDefault()
    press.stopPropagation()
    dismissName()
  }

  /**
   * Makes room for a popover that opens.
   *
   * @param change - Change of a popover that is about to come.
   */
  function makeRoom({ target, newState }: ToggleEvent): void {
    if (newState === 'open' && target !== sign.element) dismissName()
  }

  /**
   * Shows the name of the symbol to which people have come while a popover was open.
   *
   * @param change - Change of a popover that has just come.
   */
  function returnToSymbol({ newState }: ToggleEvent): void {
    if (newState === 'closed') changeSignAfter(attention.isWithFocus() ? 0 : RESTING_TIME)
  }

  /**
   * Tells whether people see the sign.
   *
   * @returns Whether the browser draws it.
   */
  function isVisible(): boolean {
    return sign.symbol() !== null && sign.element.getClientRects().length > 0
  }

  const options = { signal: end.signal }
  const early = { ...options, capture: true }
  document.addEventListener('pointerover', followPointer, options)
  document.addEventListener('pointermove', followPointer, options)
  document.documentElement.addEventListener('pointerleave', followPointer, options)
  document.addEventListener('keydown', noteKeyOrClick, early)
  document.addEventListener('pointerdown', noteKeyOrClick, early)
  document.addEventListener('focusin', followFocus, options)
  document.addEventListener('focusout', leaveFocus, options)
  document.addEventListener('click', followHiddenName, options)
  document.addEventListener('mousedown', dismissByClick, options)
  document.addEventListener('beforeinput', dismissName, options)
  document.addEventListener('beforetoggle', makeRoom, early)
  document.addEventListener('toggle', returnToSymbol, early)
  document.addEventListener('keydown', dismissByKey, early)

  return () => {
    end.abort()
    clearTimeout(wait)
    sign.hide()
    sign.element.remove()
  }
}
