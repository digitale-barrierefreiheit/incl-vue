/**
 * Texts in a field of which nobody has told the page: some programs for speech input write there without any event. An app
 * would not know of such a text, and Vue would take it away as soon as it draws the field anew, such as with an error
 * message.
 *
 * @module
 */
import { onBeforeUnmount, onMounted, type Ref, type ShallowRef } from 'vue'

/**
 * Lets the app know what stands in the field that is being set up, at the latest when people leave the field or send its
 * form.
 *
 * @param field - The field, as soon as it stands on the page.
 * @param text - Text that the app knows.
 * @returns Takes over at once what stands in the field, for a component that is about to change something there.
 */
export function useUnreportedText(
  field: Readonly<ShallowRef<HTMLInputElement | HTMLTextAreaElement | null>>,
  text: Ref<string>,
): () => void {
  const listeners = new AbortController()

  /**
   * Takes over what stands in the field.
   */
  function takeOver(): void {
    text.value = field.value!.value
  }

  /**
   * Takes it over before the app reads the answers of the form.
   *
   * @param event - Form that people send.
   */
  function takeOverBeforeSending({ target }: SubmitEvent): void {
    if (target === field.value!.form) takeOver()
  }

  onMounted(() => {
    const { signal } = listeners
    field.value!.addEventListener('blur', takeOver, { signal })
    document.addEventListener('submit', takeOverBeforeSending, { capture: true, signal })
  })
  onBeforeUnmount(() => listeners.abort())
  return takeOver
}
