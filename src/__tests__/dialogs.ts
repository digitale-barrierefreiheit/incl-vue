/**
 * Stands in for dialogs above the page, which jsdom does not know, so that they open, close, move the focus and report
 * that in tests as they do in a browser. What people see remains to the end-to-end tests: `:modal` finds nothing here.
 *
 * @module
 */
import { afterAll, beforeAll } from 'vitest'

/**
 * Everything in a dialog that can take the focus.
 */
const CONTROLS = 'button, input, select, textarea'

/**
 * Elements that had the focus before a dialog has opened, by the dialog.
 */
const focusedBefore = new WeakMap<HTMLDialogElement, Element | null>()

/**
 * What browsers know about every dialog and jsdom does not.
 */
const DIALOG_INTERFACE: PropertyDescriptorMap & ThisType<HTMLDialogElement> = {
  showModal: {
    configurable: true,
    value() {
      if (!this.isConnected) throw new DOMException('The dialog is not on the page.')
      focusedBefore.set(this, document.activeElement)
      this.open = true
      const first = this.querySelector<HTMLElement>('[autofocus]') ?? this.querySelector(CONTROLS)
      first?.focus()
    },
  },
  close: {
    configurable: true,
    value() {
      if (!this.open) return
      this.open = false
      const before = focusedBefore.get(this)
      if (before instanceof HTMLElement) before.focus()
      setTimeout(() => this.dispatchEvent(new Event('close')))
    },
  },
}

/**
 * Presses the Escape key in a dialog, which closes it unless the page keeps the browser from doing so.
 *
 * @param dialog - Dialog that is open.
 * @param mayBeKept - Whether the page can keep it open. Chrome does not let it do so twice in a row.
 */
export function pressEscape(dialog: HTMLDialogElement, mayBeKept = true): void {
  const isClosing = dialog.dispatchEvent(new Event('cancel', { cancelable: mayBeKept }))
  if (isClosing) dialog.close()
}

/**
 * Lets the dialogs in all tests of a group open above the page, until the examples of the last one have left it.
 */
export function standInForDialogs(): void {
  beforeAll(() => {
    Object.defineProperties(HTMLDialogElement.prototype, DIALOG_INTERFACE)
  })

  afterAll(() => {
    for (const name of Object.keys(DIALOG_INTERFACE))
      Reflect.deleteProperty(HTMLDialogElement.prototype, name)
  })
}
