/**
 * Checks what a component learns about the last action of people in a text editor. Notices and dialogs check the rest.
 *
 * @module
 */
import { mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, onTestFinished } from 'vitest'
import { defineComponent } from 'vue'
import { useLastAction, type LastAction } from '../last-action.ts'

/**
 * What the component learns.
 */
let action: LastAction

/**
 * Finds an element on the page.
 *
 * @param selector - Selector of the element.
 * @returns The element.
 */
function find(selector: string): HTMLElement {
  return document.querySelector<HTMLElement>(selector)!
}

beforeEach(() => {
  const page = document.body.appendChild(document.createElement('main'))
  page.innerHTML =
    '<button>Fett</button><div contenteditable="true" tabindex="0">Eins</div><textarea hidden></textarea>'
  onTestFinished(() => page.remove())
  mount(defineComponent({ setup: () => ((action = useLastAction()), () => null) }))
})

describe('useLastAction', () => {
  it('takes a text editor for a field: the focus stays there while people press its buttons', () => {
    find('[contenteditable]').focus()
    find('button').click()
    expect(action.lastUsed.value).toBe(find('[contenteditable]'))
    expect(action.findTrigger()).toBe(find('[contenteditable]'))
  })

  it('does not take the hidden text area, which only follows the editor, for one', () => {
    for (const selector of ['[contenteditable]', 'textarea']) {
      find(selector).dispatchEvent(new InputEvent('input', { bubbles: true }))
    }
    expect(action.lastUsed.value).toBe(find('[contenteditable]'))
  })
})
