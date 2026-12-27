/**
 * Notices how long something has been going on, such as an action or a load, so that people hear of it when it
 * takes its time.
 *
 * @module
 */
import { onMounted, shallowRef, watch, type Ref } from 'vue'

/**
 * Time in milliseconds after which something takes longer than usual. The ring of the design system stands
 * still from then on, and only words tell people that it still goes on.
 */
export const USUAL_TIME = 5000

/**
 * What people read when something takes longer than usual, unless an app says it in other words.
 */
export const SLOW_LABEL = 'Das dauert länger als sonst.'

/**
 * Follows something that may take its time, for the component that is being set up.
 *
 * @param isGoingOn - Tells whether it goes on.
 * @param time - Time in milliseconds.
 * @returns Whether it has been going on for this time, without an end in between.
 */
export function useLasting(isGoingOn: () => boolean, time: number): Readonly<Ref<boolean>> {
  const isLasting = shallowRef(false)

  /**
   * Begins to count the time as soon as it goes on, and forgets it with the end.
   *
   * @param goesOn - Whether it goes on now.
   * @param _ - Whether it went on before.
   * @param onEnd - Takes what to do at the next change.
   */
  function countTime(goesOn: boolean, _: unknown, onEnd: (stop: () => void) => void): void {
    isLasting.value = false
    if (!goesOn) return
    const timer = setTimeout(() => {
      isLasting.value = true
    }, time)
    onEnd(() => clearTimeout(timer))
  }

  onMounted(() => watch(isGoingOn, countTime, { immediate: true, flush: 'sync' }))
  return isLasting
}
