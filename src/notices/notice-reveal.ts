/**
 * Brings notices into view that people would otherwise miss, because they appear outside of the window.
 *
 * @module
 */
import { watch, type Ref } from 'vue'
import { bringIntoView } from './bring-into-view.ts'
import { useLastAction } from './last-action.ts'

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
  const { element, isOpen, title, isLive, isUnprompted } = notice
  const { findTrigger } = useLastAction()

  watch(
    [isOpen, title],
    (_now, [wasOpen]) => {
      const trigger = findTrigger()
      if (!element.value || !trigger) return
      const isNews = !wasOpen || isLive()
      const isOwnTrigger = element.value.contains(trigger)
      if (!isOwnTrigger && (isUnprompted() || !isNews)) return
      const isHigherThanWindow = element.value.offsetHeight > window.innerHeight
      bringIntoView(trigger)
      bringIntoView(element.value, isHigherThanWindow ? 'start' : 'nearest')
    },
    { flush: 'post' },
  )
}
