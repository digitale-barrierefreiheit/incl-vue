/**
 * Lets notices scroll into view where people would otherwise miss them, such as below a switch at the
 * lower edge of the window.
 *
 * @module
 */
import { inject, provide, watch, type InjectionKey, type Ref } from 'vue'

/**
 * Key under which a component asks the notices inside it to scroll into view.
 */
const REVEALS_NOTICES: InjectionKey<boolean> = Symbol('reveals notices')

/**
 * Asks the notices inside the component that is being set up to scroll into view as they open.
 */
export function revealNotices(): void {
  provide(REVEALS_NOTICES, true)
}

/**
 * Scrolls the notice that is being set up into view as it opens, if a component around it asks for
 * it and as far as the notice is not in the window yet.
 *
 * @param isOpen - Whether the notice is open.
 * @param notice - Element of the notice, as long as it is open.
 */
export function useNoticeReveal(
  isOpen: Ref<boolean>,
  notice: Readonly<Ref<HTMLElement | null>>,
): void {
  if (!inject(REVEALS_NOTICES, false)) return
  watch(isOpen, () => notice.value?.scrollIntoView({ block: 'nearest' }), { flush: 'post' })
}
