/**
 * More contrast on the page, as people switch it on with one of its buttons. All of them share the choice.
 *
 * @module
 */
import { computed, shallowRef, type WritableComputedRef } from 'vue'
import { createPageService } from '../shared/page-service.ts'
import { readStoredContrast, showContrast, storeContrast } from './page-colors.ts'

/**
 * Whether people have switched more contrast on.
 */
const isMore = shallowRef(false)

/**
 * Takes over what people have chosen before, on another page or in another tab.
 */
function followStoredChoice(): void {
  isMore.value = readStoredContrast()
  showContrast(isMore.value)
}

/**
 * Follows what people do on other pages.
 */
const followPages = createPageService(() => {
  const end = new AbortController()
  const options = { signal: end.signal }
  window.addEventListener('pageshow', followStoredChoice, options)
  window.addEventListener('storage', followStoredChoice, options)
  return () => end.abort()
})

/**
 * What a button for more contrast shows and does.
 */
export interface Contrast {
  /** Whether more contrast is on, for the button to show and to change. */
  isMoreContrast: WritableComputedRef<boolean>
  /** Takes over what people have chosen before. */
  followStoredChoice: () => void
}

/**
 * More contrast, for the button that is being set up.
 *
 * @returns What the button shows and does.
 */
export function useContrast(): Contrast {
  followPages()
  return {
    isMoreContrast: computed({
      get: () => isMore.value,
      set: (isOn) => {
        isMore.value = isOn
        storeContrast(isOn)
        showContrast(isOn)
      },
    }),
    followStoredChoice,
  }
}
