/**
 * Attributes of native elements that an app may write on a component, which passes them on.
 *
 * Vue must not take them for props, or they would not reach the element. The directive `@vue-ignore`
 * keeps it from doing so, here in one place for all components.
 *
 * @module
 */
import type { ButtonHTMLAttributes, HTMLAttributes } from 'vue'

/**
 * Attributes of native controls. Those with which the browser would check an answer itself, such as
 * `required`, are missing on purpose: the form checks it, and says in its own words what is wrong.
 */
interface NativeControlAttributes extends HTMLAttributes {
  /** Name under which a form sends the answer. */
  name?: string
  /** Id of the form to which the control belongs, if it stands outside of it. */
  form?: string
  /** What the browser may fill in, such as `email`. */
  autocomplete?: string
}

/**
 * Attributes that a component passes on to its outer element.
 */
export interface ElementAttributes extends /* @vue-ignore */ HTMLAttributes {}

/**
 * Attributes that a component passes on to its button.
 */
export interface ButtonAttributes extends /* @vue-ignore */ Omit<
  ButtonHTMLAttributes,
  'disabled'
> {}

/**
 * Attributes that a component passes on to its input, its text area or its select.
 */
export interface ControlAttributes extends /* @vue-ignore */ NativeControlAttributes {}
