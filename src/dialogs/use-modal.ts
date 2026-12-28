/**
 * What dialogs need besides the browser, which lays them above the page, keeps the focus inside, closes them with the
 * Escape key and gives the focus back. The rules are those of the script that the manual shows for websites without Vue.
 *
 * @module
 */
import { onBeforeUnmount, onDeactivated, onMounted, watch, type Ref, type ShallowRef } from 'vue'
import { ignoreDoubleClicks } from '../shared/double-clicks.ts'
import { useLastAction } from '../shared/last-action.ts'
import { chooseFirstFocus, showTitle } from './first-focus.ts'
import { prepareFocusReturn } from './focus-return.ts'

/**
 * Time in milliseconds for which no click counts in a dialog that has just opened, because one there can delete
 * something for good.
 */
const OPENING_TIME = 1000

/**
 * Opens and closes the dialog of the component that is being set up as its app wants it. It closes before anything else
 * on the page changes, so that the focus is back when a notice tells the result, and when the app leaves its page, even
 * if it keeps the page for later.
 *
 * @param dialog - The dialog.
 * @param open - Whether it shall be open. It follows the browser too.
 * @returns What the dialog has to call when the browser reports that it has closed (`close`). That comes a moment later:
 *   if the dialog is open again by then, it counts for nothing.
 */
export function useModal(
  dialog: Readonly<ShallowRef<HTMLDialogElement | null>>,
  open: Ref<boolean>,
): () => void {
  /**
   * What tells that the dialog closes, as long as it is open.
   */
  let closing: AbortController | undefined

  const { findTrigger } = useLastAction()

  /**
   * Opens the dialog.
   */
  function show(): void {
    const element = dialog.value!
    if (element.open) return
    const { signal } = (closing = new AbortController())
    prepareFocusReturn(findTrigger(), signal)
    chooseFirstFocus(element, signal)
    element.showModal()
    showTitle(element)
    ignoreDoubleClicks(signal, OPENING_TIME)
  }

  /**
   * Closes the dialog.
   */
  function hide(): void {
    if (dialog.value?.open) dialog.value.close()
    closing?.abort()
  }

  watch(open, (isOpen) => !isOpen && hide())
  onMounted(() => watch(open, (isOpen) => isOpen && show(), { immediate: true, flush: 'post' }))
  onBeforeUnmount(hide)
  onDeactivated(hide)

  return () => {
    if (dialog.value?.open) return
    closing?.abort()
    open.value = false
  }
}
