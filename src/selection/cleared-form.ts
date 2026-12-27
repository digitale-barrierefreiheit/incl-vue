/**
 * Form around a component that a button clears. The browser then sets all fields back without telling
 * anyone about the single ones.
 *
 * @module
 */
import { onBeforeUnmount, onMounted, shallowRef, type Ref } from 'vue'

/**
 * Hears of it when a button has cleared the form around the component that is being set up.
 *
 * @param getElement - Returns an element of the component.
 * @param beginAnew - Called with the event of the browser after everything has answered it, and the browser
 *   itself has set the fields back, unless the app has prevented that.
 * @returns How often that has happened.
 */
export function useClearedForm(
  getElement: () => Element,
  beginAnew: (event: Event) => void,
): Readonly<Ref<number>> {
  const clearings = shallowRef(0)
  const listeners = new AbortController()

  /**
   * Waits until everything has answered the event and the browser has set the fields back.
   *
   * @param event - Event of the form.
   */
  function beginLater(event: Event): void {
    setTimeout(() => {
      if (listeners.signal.aborted) return
      beginAnew(event)
      clearings.value += 1
    })
  }

  onMounted(() => {
    const form = getElement().closest('form')
    form?.addEventListener('reset', beginLater, { signal: listeners.signal })
  })
  onBeforeUnmount(() => listeners.abort())
  return clearings
}
