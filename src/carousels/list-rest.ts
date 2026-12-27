/**
 * Rest of a list that has moved. Not every browser tells when a movement has ended, so the list counts as resting once
 * nothing has moved for a while.
 *
 * @module
 */
import { onBeforeUnmount } from 'vue'

/**
 * Lets the carousel that is being set up notice when its list has come to rest.
 *
 * @param settle - What happens then.
 * @returns A function that starts to wait anew, for this time in milliseconds.
 */
export function useListRest(settle: () => void): (time: number) => void {
  let rest: ReturnType<typeof setTimeout> | undefined
  onBeforeUnmount(() => clearTimeout(rest))
  return (time) => {
    clearTimeout(rest)
    rest = setTimeout(settle, time)
  }
}
