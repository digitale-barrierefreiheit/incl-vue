/**
 * Keeps a password that people type, or that a password manager fills in, before the scripts of a page have arrived. Vue
 * keeps such a text only in an input that shows it, and would empty one that hides its characters.
 *
 * @module
 */
import type { Directive } from 'vue'

/**
 * Early passwords by their inputs.
 */
const earlyPasswords = new WeakMap<HTMLInputElement, string>()

/**
 * Keeps the early password of an input, as if people wrote it now, so that the model learns of it. It belongs behind
 * `v-model`, which has set the input back by then.
 */
export const vEarlyPassword: Directive<HTMLInputElement> = {
  created(input) {
    const isEarly = input.parentNode !== null && input.value !== input.defaultValue
    if (isEarly) earlyPasswords.set(input, input.value)
  },
  mounted(input) {
    const password = earlyPasswords.get(input)
    if (password === undefined) return
    input.value = password
    input.dispatchEvent(new Event('input', { bubbles: true }))
  },
}
