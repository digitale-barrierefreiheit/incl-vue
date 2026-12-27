/**
 * Brings notices into view that people would otherwise miss, because they appear outside of the window.
 *
 * @module
 */
import { onMounted, watch, type Ref } from 'vue'
import { comesLater } from '../shared/appearance.ts'
import { bringIntoView } from '../shared/bring-into-view.ts'
import { useLastAction } from '../shared/last-action.ts'

/**
 * What decides whether a notice comes into view.
 */
export interface RevealedNotice {
  /** Element of the notice, as long as it is open. */
  element: Readonly<Ref<HTMLElement | null>>
  /** Whether the notice is open. */
  isOpen: Ref<boolean>
  /** Title of the notice. Another one tells how the next attempt has ended. */
  title: () => string | undefined
  /** Whether screen readers read out what is new in the notice. */
  isLive: () => boolean
  /** Whether the notice appears by itself, and not because people have done something. */
  isUnprompted: () => boolean
  /**
   * Whether the notice tells a result even if its whole component is new: in the place of an entry or in a dialog.
   */
  isResult: () => boolean
}

/**
 * Brings the notice that is being set up into view as it opens or gets another title, together with the
 * button or field with which people have started the action that it is about. The page stays where it is
 * if they have done nothing or have gone on since. It also stays if the notice appears by itself, or if
 * nobody has to be told about its title, unless people have pressed a button in this very notice.
 *
 * @param notice - What decides whether the notice comes into view.
 */
export function useNoticeReveal(notice: RevealedNotice): void {
  const { element, isOpen, title, isLive, isUnprompted, isResult } = notice
  const { findTrigger } = useLastAction()
  const isNew = comesLater()

  /**
   * Brings the notice into view if people have to see it now.
   *
   * @param wasOpen - Whether the notice has been open before.
   */
  function reveal(wasOpen: boolean): void {
    const trigger = findTrigger()
    if (!element.value || !trigger) return
    const isNews = !wasOpen || isLive()
    const isOwnTrigger = element.value.contains(trigger)
    if (!isOwnTrigger && (isUnprompted() || !isNews)) return
    const isHigherThanWindow = element.value.offsetHeight > window.innerHeight
    bringIntoView(trigger)
    bringIntoView(element.value, isHigherThanWindow ? 'start' : 'nearest')
  }

  onMounted(() => {
    if (isNew && isResult()) reveal(false)
  })
  watch([isOpen, title], (_now, [wasOpen]) => reveal(wasOpen), { flush: 'post' })
}
