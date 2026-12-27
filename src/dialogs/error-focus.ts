/**
 * Leads people to what is wrong with their answers in a dialog. With three fields at most, it needs no error summary.
 *
 * @module
 */
import { nextTick, onBeforeUnmount, onMounted, watch, type ShallowRef } from 'vue'
import { bringIntoView } from '../shared/bring-into-view.ts'
import { useLastAction } from '../shared/last-action.ts'
import type { SpokenLine } from '../shared/spoken-line.ts'
import { findWrongField } from './dialog-fields.ts'

/**
 * What decides when and how people learn about an error.
 */
export interface DialogErrors {
  /** Dialog with the fields. */
  dialog: Readonly<ShallowRef<HTMLElement | null>>
  /** Whether the app is still checking the answers. */
  isChecking: () => boolean
  /** Line of the dialog that only screen readers read out. */
  line: SpokenLine
}

/**
 * Gives the focus to the first field with an error as soon as people have triggered the action of the dialog that is
 * being set up and the app shows what is wrong. If the focus is there already, screen readers would say nothing: then
 * they read out the message from the line. Once people have gone on, the focus stays where it is.
 *
 * @param errors - What decides when and how people learn about an error.
 * @returns A function to call after every action.
 */
export function useErrorFocus({ dialog, isChecking, line }: DialogErrors): () => Promise<void> {
  /**
   * Message to which people have been led since the last action. Before the first one, they are led nowhere.
   */
  let shownMessage: string | null | undefined

  const { findTrigger, replaceTrigger } = useLastAction()

  /**
   * Gives the focus to a field, or says its message if it has the focus already.
   *
   * @param field - Field with an error.
   * @param message - Its message.
   */
  function goTo(field: HTMLElement, message: string): void {
    line.clear()
    if (document.activeElement === field) line.say(message)
    field.focus({ preventScroll: true })
    replaceTrigger(field)
    bringIntoView(field.closest<HTMLElement>('.field, .field-group') ?? field)
    bringIntoView(field)
  }

  /**
   * Leads people to the first error if they wait for an answer and do not know about it.
   */
  function showError(): void {
    if (shownMessage === undefined || isChecking() || !findTrigger()) return
    const field = findWrongField(dialog.value!)
    const message = field?.closest('.field, .field-group')?.querySelector('.field-error')
    if (!message || message.textContent === shownMessage) return
    shownMessage = message.textContent
    goTo(field!, shownMessage)
  }

  onMounted(() => {
    const changes = new MutationObserver(showError)
    changes.observe(dialog.value!, { subtree: true, childList: true, characterData: true })
    onBeforeUnmount(() => changes.disconnect())
  })
  watch(isChecking, showError, { flush: 'post' })

  return async () => {
    shownMessage = null
    await nextTick()
    showError()
  }
}
