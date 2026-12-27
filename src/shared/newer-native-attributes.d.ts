/**
 * Attributes of native elements that browsers know, and the types of Vue do not know yet.
 *
 * @module
 */
import 'vue'

declare module 'vue' {
  /**
   * Attributes of every element.
   */
  interface HTMLAttributes {
    /** Makes the element a popover, which stays closed until something opens it. */
    popover?: boolean | '' | 'auto' | 'manual'
  }

  /**
   * Attributes of a button.
   */
  interface ButtonHTMLAttributes {
    /** Id of the popover that the button opens or closes. */
    popovertarget?: string
    /** What the button does with its popover. */
    popovertargetaction?: 'toggle' | 'show' | 'hide'
  }
}
