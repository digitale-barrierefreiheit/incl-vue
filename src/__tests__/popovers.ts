/**
 * Stands in for popovers, which jsdom does not know, so that they open, close and report both in tests as
 * they do in a browser. What lies above the page remains to the end-to-end tests.
 *
 * @module
 */
import { afterAll, beforeAll } from 'vitest'

/**
 * State of a popover.
 */
type PopoverState = 'open' | 'closed'

/**
 * Popovers that are open.
 */
const openPopovers = new WeakSet<HTMLElement>()

/**
 * Lets a popover report its new state.
 *
 * @param popover - Popover that opens or closes.
 * @param type - Whether it is about to change or has changed.
 * @param newState - State after the change.
 */
function report(
  popover: HTMLElement,
  type: 'beforetoggle' | 'toggle',
  newState: PopoverState,
): void {
  const oldState = newState === 'open' ? 'closed' : 'open'
  popover.dispatchEvent(new ToggleEvent(type, { oldState, newState }))
}

/**
 * Opens or closes a popover and reports that. The second report comes a moment later, as in a browser.
 *
 * @param popover - Popover that opens or closes.
 * @param newState - State after the change.
 */
function change(popover: HTMLElement, newState: PopoverState): void {
  report(popover, 'beforetoggle', newState)
  if (newState === 'open') openPopovers.add(popover)
  else openPopovers.delete(popover)
  queueMicrotask(() => report(popover, 'toggle', newState))
}

/**
 * What browsers know about every element and jsdom does not.
 */
const POPOVER_INTERFACE: PropertyDescriptorMap & ThisType<HTMLElement> = {
  popover: {
    configurable: true,
    get() {
      return this.getAttribute('popover')
    },
    set(kind: string) {
      this.setAttribute('popover', kind)
    },
  },
  showPopover: {
    configurable: true,
    value() {
      if (!this.isConnected) throw new DOMException('The popover is not on the page.')
      if (!openPopovers.has(this)) change(this, 'open')
    },
  },
  hidePopover: {
    configurable: true,
    value() {
      if (openPopovers.has(this)) change(this, 'closed')
    },
  },
  matches: {
    configurable: true,
    value(selector: string) {
      const isAboutPopovers = selector === ':popover-open'
      return isAboutPopovers ? isPopoverOpen(this) : Element.prototype.matches.call(this, selector)
    },
  },
}

/**
 * Opens or closes the popover of a button after a click on it, as browsers do unless a script has answered the click.
 *
 * @param click - Click anywhere on the page.
 */
function followButton({ target, defaultPrevented }: Event): void {
  const button = (target as Element).closest('[popovertarget]')
  const popover = document.getElementById(button?.getAttribute('popovertarget') ?? '')
  if (!popover || defaultPrevented) return
  const mayOpen = button!.getAttribute('popovertargetaction') !== 'hide'
  if (isPopoverOpen(popover)) popover.hidePopover()
  else if (mayOpen) popover.showPopover()
}

/**
 * Tells whether a popover is open.
 *
 * @param popover - Popover on the page.
 * @returns Whether it is open.
 */
export function isPopoverOpen(popover: HTMLElement): boolean {
  return popover.isConnected && openPopovers.has(popover)
}

/**
 * Lets the elements in all tests of a group know popovers, until the examples of the last one have left the page.
 */
export function standInForPopovers(): void {
  beforeAll(() => {
    Object.defineProperties(HTMLElement.prototype, POPOVER_INTERFACE)
    window.addEventListener('click', followButton)
  })

  afterAll(() => {
    window.removeEventListener('click', followButton)
    for (const name of Object.keys(POPOVER_INTERFACE))
      Reflect.deleteProperty(HTMLElement.prototype, name)
  })
}
