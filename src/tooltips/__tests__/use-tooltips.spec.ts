/**
 * Checks when the name of a symbol shows: for a pointer that rests, for the focus of the keyboard, and as long as
 * nobody dismisses it.
 *
 * @module
 */
import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import { isPopoverOpen, standInForPopovers } from '../../__tests__/popovers.ts'
import { useTooltips } from '../use-tooltips.ts'

/**
 * Control with only a symbol that shows its name, beside a text field.
 */
const SymbolControl = defineComponent({
  props: { name: { type: String, required: true } },
  setup(props) {
    useTooltips()
    return () =>
      h('button', [
        h('span', { class: 'icon' }),
        h('span', { class: 'visually-hidden' }, props.name),
      ])
  },
})

/**
 * Shows a control with only a symbol on the page.
 *
 * @param name - Name of the control.
 * @returns The control in its app.
 */
function showControl(name: string): VueWrapper {
  return mount(SymbolControl, { props: { name }, attachTo: document.body })
}

/**
 * Moves a pointer onto an element or on it.
 *
 * @param target - What the pointer has reached.
 * @param pointerType - What people point with.
 * @param type - Kind of the event.
 */
function point(target: Element, pointerType = 'mouse', type = 'pointermove'): void {
  target.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerType }))
}

/**
 * Presses a key.
 *
 * @param target - Element with the focus.
 * @param key - The key.
 * @returns Whether the browser answers the key.
 */
function press(target: Element, key: string): boolean {
  return target.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
  )
}

/**
 * Finds the sign on the page.
 *
 * @returns The sign, whether or not it shows.
 */
function findSign(): HTMLElement | null {
  return document.querySelector<HTMLElement>('.tooltip')
}

/**
 * Reads the name that shows.
 *
 * @returns The name, or `null` while there is none to see.
 */
function readName(): string | null {
  const sign = findSign()
  return sign && isPopoverOpen(sign) ? sign.textContent : null
}

describe('useTooltips', () => {
  /**
   * The first symbol on the page.
   */
  let print: VueWrapper

  /**
   * The second one.
   */
  let search: VueWrapper

  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    document.body.replaceChildren()
  })

  it('does nothing in a browser that knows no popovers', () => {
    print = showControl('Drucken')
    point(print.element)
    vi.runAllTimers()
    expect(findSign()).toBeNull()
  })

  describe('in a browser that knows popovers', () => {
    standInForPopovers()

    beforeEach(() => {
      print = showControl('Drucken')
      search = showControl('Suchen')
    })

    it('shows the name once a pointer rests on the symbol', () => {
      point(print.element, 'mouse', 'pointerover')
      vi.advanceTimersByTime(299)
      expect(readName()).toBeNull()
      vi.advanceTimersByTime(1)
      expect(readName()).toBe('Drucken')
    })

    it('waits no longer because the pointer moves on the symbol', () => {
      point(print.element)
      vi.advanceTimersByTime(200)
      point(print.element.firstElementChild!)
      vi.advanceTimersByTime(100)
      expect(readName()).toBe('Drucken')
    })

    it('shows no name to a pointer that only passes', () => {
      point(print.element)
      vi.advanceTimersByTime(200)
      point(document.body)
      vi.runAllTimers()
      expect(readName()).toBeNull()
    })

    it('shows the next name without the wait', () => {
      point(print.element)
      vi.runAllTimers()
      point(search.element)
      vi.advanceTimersByTime(0)
      expect(readName()).toBe('Suchen')
    })

    it('leaves a moment after the pointer', () => {
      point(print.element)
      vi.runAllTimers()
      point(document.body)
      vi.advanceTimersByTime(299)
      expect(readName()).toBe('Drucken')
      vi.advanceTimersByTime(1)
      expect(readName()).toBeNull()
    })

    it('leaves with a pointer that leaves the window', () => {
      point(print.element)
      vi.runAllTimers()
      document.documentElement.dispatchEvent(new PointerEvent('pointerleave'))
      vi.runAllTimers()
      expect(readName()).toBeNull()
    })

    it('stays while the pointer rests on the sign', () => {
      point(print.element)
      vi.runAllTimers()
      point(findSign()!)
      vi.runAllTimers()
      expect(readName()).toBe('Drucken')
    })

    it('does not take a sign that opens under the pointer for one that somebody points at', () => {
      ;(print.element as HTMLElement).focus()
      vi.runAllTimers()
      point(findSign()!, 'mouse', 'pointerover')
      ;(print.element as HTMLElement).blur()
      vi.runAllTimers()
      expect(readName()).toBeNull()
    })

    it('shows the name at once for the focus of the keyboard', () => {
      ;(print.element as HTMLElement).focus()
      vi.advanceTimersByTime(0)
      expect(readName()).toBe('Drucken')
      ;(print.element as HTMLElement).blur()
      vi.advanceTimersByTime(0)
      expect(readName()).toBeNull()
    })

    it('shows the name for a focus that comes with a key, also where a browser draws no ring then', () => {
      vi.spyOn(HTMLElement.prototype, 'matches').mockImplementation(function (
        this: Element,
        selector,
      ) {
        return selector === ':focus-visible'
          ? false
          : Element.prototype.matches.call(this, selector)
      })
      document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
      ;(print.element as HTMLElement).focus()
      vi.runAllTimers()
      expect(readName()).toBeNull()
      press(print.element, 'ArrowRight')
      ;(search.element as HTMLElement).focus()
      vi.runAllTimers()
      expect(readName()).toBe('Suchen')
    })

    it('stays with the focus while the page moves under the pointer', () => {
      ;(print.element as HTMLElement).focus()
      point(search.element, 'mouse', 'pointerover')
      vi.runAllTimers()
      expect(readName()).toBe('Drucken')
      point(search.element)
      vi.runAllTimers()
      expect(readName()).toBe('Suchen')
    })

    it.each([
      ['at once if a key has hidden it', 'keydown', 'Berichte'],
      ['not if a click has hidden it', 'pointerdown', null],
    ])('shows a name %s', (_, type, name) => {
      const area = document.body.appendChild(document.createElement('button'))
      area.innerHTML = '<span class="icon"></span><span>Berichte</span>'
      area.addEventListener('click', () => (area.lastElementChild!.className = 'visually-hidden'))
      area.dispatchEvent(new Event(type, { bubbles: true }))
      area.focus()
      vi.runAllTimers()
      expect(readName()).toBeNull()
      area.click()
      vi.advanceTimersByTime(0)
      expect(readName()).toBe(name)
    })

    it('does not show a name again that people have dismissed, although they press its button', () => {
      ;(print.element as HTMLElement).focus()
      vi.runAllTimers()
      press(print.element, 'Escape')
      press(print.element, 'Enter')
      ;(print.element as HTMLElement).click()
      vi.runAllTimers()
      expect(readName()).toBeNull()
    })

    it('shows no name to a finger', () => {
      point(print.element, 'touch')
      vi.runAllTimers()
      expect(readName()).toBeNull()
    })

    it('closes at once with the Escape key, which does nothing else then', () => {
      const listen = vi.fn()
      print.element.addEventListener('keydown', listen)
      point(print.element)
      vi.runAllTimers()
      expect(press(print.element, 'Tab')).toBe(true)
      expect(press(print.element, 'Escape')).toBe(false)
      expect(readName()).toBeNull()
      expect(listen).toHaveBeenCalledTimes(1)
      expect(press(print.element, 'Escape')).toBe(true)
      expect(listen).toHaveBeenCalledTimes(2)
    })

    it('leaves together with the focus, so that the next Escape key is for the dialog around it', () => {
      ;(print.element as HTMLElement).focus()
      vi.runAllTimers()
      ;(print.element as HTMLElement).blur()
      expect(press(print.element, 'Escape')).toBe(true)
    })

    it('closes with a click on the sign, which leaves the focus where it is', () => {
      point(print.element)
      vi.runAllTimers()
      const click = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
      expect(findSign()!.dispatchEvent(click)).toBe(false)
      vi.runAllTimers()
      expect(readName()).toBeNull()
    })

    it('leaves every other click to the page', () => {
      point(print.element)
      vi.runAllTimers()
      const click = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
      expect(print.element.dispatchEvent(click)).toBe(true)
      vi.runAllTimers()
      expect(readName()).toBe('Drucken')
    })

    it('makes room for what people write', () => {
      point(print.element)
      vi.runAllTimers()
      document.body.dispatchEvent(new InputEvent('beforeinput', { bubbles: true }))
      vi.runAllTimers()
      expect(readName()).toBeNull()
    })

    it('makes room for a popover that opens', () => {
      const popover = document.body.appendChild(document.createElement('div'))
      point(print.element)
      vi.runAllTimers()
      popover.showPopover()
      vi.runAllTimers()
      expect(readName()).toBeNull()
    })

    it('shows the name of the symbol that people have reached when a popover closes', async () => {
      const popover = document.body.appendChild(document.createElement('div'))
      popover.showPopover()
      ;(search.element as HTMLElement).focus()
      popover.hidePopover()
      await Promise.resolve()
      vi.advanceTimersByTime(0)
      expect(readName()).toBe('Suchen')
    })

    it('shows no name of a symbol that has left the page in the meantime', () => {
      point(print.element)
      print.unmount()
      vi.runAllTimers()
      expect(readName()).toBeNull()
    })

    it('leaves nothing behind with the last component that shows names', () => {
      point(print.element)
      vi.runAllTimers()
      print.unmount()
      expect(findSign()).not.toBeNull()
      search.unmount()
      expect(findSign()).toBeNull()
      const button = document.body.appendChild(document.createElement('button'))
      button.innerHTML = '<span class="icon"></span><span class="visually-hidden">Drucken</span>'
      point(button)
      vi.runAllTimers()
      expect(findSign()).toBeNull()
    })
  })
})
