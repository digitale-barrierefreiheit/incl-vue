/**
 * What is left of a password when people send it or leave the page. The next person at this device must not get to it with
 * the way back and a press on the eye.
 *
 * @module
 */
import { onBeforeUnmount, onDeactivated, onMounted } from 'vue'

/**
 * Field with a password that people may leave behind.
 */
export interface LeftField {
  /** Returns the form that sends the password, if there is one. */
  getForm: () => HTMLFormElement | null
  /** Hides the password before the browser sends the form. It might keep a shown one as ordinary text. */
  prepareSending: () => void
  /** Hides the password. */
  hide: () => void
  /** Empties the field and forgets everything about the password. */
  forget: () => void
}

/**
 * Hides the password of the field that is being set up as soon as people send it or leave the page, and lets nothing of
 * it stay once it was sent.
 *
 * @param field - The field.
 */
export function useLeftPassword(field: LeftField): void {
  const listeners = new AbortController()

  /**
   * Whether people have sent the password.
   */
  let isSent = false

  /**
   * Notes that people send the password.
   *
   * @param event - Form that people send.
   */
  function noteSending({ target }: SubmitEvent): void {
    if (target !== field.getForm()) return
    field.prepareSending()
    isSent = true
  }

  /**
   * Leaves behind what nobody can read.
   */
  function leave(): void {
    if (isSent) field.forget()
    else field.hide()
    isSent = false
  }

  onMounted(() => {
    const { signal } = listeners
    document.addEventListener('submit', noteSending, { capture: true, signal })
    window.addEventListener('pagehide', leave, { signal })
  })
  onDeactivated(leave)
  onBeforeUnmount(() => listeners.abort())
}
