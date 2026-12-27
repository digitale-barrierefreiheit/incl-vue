/**
 * Gives the focus back when a notice disappears together with the button that people have pressed in it.
 *
 * @module
 */
import { shallowRef, watch, type Ref } from 'vue'
import { bringIntoView } from '../shared/bring-into-view.ts'
import { useLastAction } from '../shared/last-action.ts'

/**
 * Moves the focus to the button or field that people used last before the notice that is being set up, as
 * this one closes with the focus in it. That happens before the notice disappears and the next one
 * appears, so that it does not interrupt screen readers. If the button or field is gone, the app knows
 * better where people go on.
 *
 * @param notice - Element of the notice, as long as it is open.
 * @param isOpen - Whether the notice is open.
 */
export function useFocusReturn(
  notice: Readonly<Ref<HTMLElement | null>>,
  isOpen: Ref<boolean>,
): void {
  const { lastUsed, findTrigger, replaceTrigger } = useLastAction()
  const usedBefore = shallowRef<HTMLElement | null>(null)

  /**
   * Tells whether the focus would get lost with the notice: because it is in there, or because it is
   * nowhere since people have pressed a button in there, as in Safari.
   *
   * @returns Whether somebody has to give it back.
   */
  function holdsFocus(): boolean {
    const focused = document.activeElement
    const isNowhere = focused?.contains(notice.value) && notice.value?.contains(lastUsed.value)
    return Boolean(isNowhere || notice.value?.contains(focused))
  }

  watch(
    lastUsed,
    (control) => {
      if (!notice.value?.contains(control)) usedBefore.value = control
    },
    { flush: 'sync', immediate: true },
  )

  watch(isOpen, () => {
    const control = usedBefore.value
    if (!control || !holdsFocus()) return
    const isWaiting = findTrigger() !== null
    control.focus({ preventScroll: true })
    if (document.activeElement !== control) return
    replaceTrigger(control)
    if (isWaiting) bringIntoView(control)
  })
}
