/**
 * Course of a loading sign: when it appears, what it says, and what only screen readers say at the end.
 *
 * @module
 */
import { computed, watch, type ComputedRef, type Ref } from 'vue'
import { USUAL_TIME, useLasting } from '../shared/lasting.ts'
import { useSpokenLine } from '../shared/spoken-line.ts'

/**
 * Time in milliseconds within which something may load without a sign.
 */
const UNNOTICED_TIME = 1000

/**
 * What a loading sign has to know.
 */
export interface Load {
  /** Whether something loads. */
  isLoading: () => boolean
  /** What loads, as a sentence. */
  label: () => string
  /** What the sign says besides if that takes longer than usual. */
  slowLabel: () => string
  /** What screen readers say at the end, if they say something. */
  loadedLabel: () => string | undefined
}

/**
 * What a loading sign says now.
 */
export interface LoadingSign {
  /** Words in the sign. */
  sentence: ComputedRef<string>
  /** Whether the sign only speaks to screen readers. */
  isHidden: Readonly<Ref<boolean>>
}

/**
 * Lets the sign that is being set up follow a load.
 *
 * @param load - What the sign has to know.
 * @returns What it says now.
 */
export function useLoadingSign({ isLoading, label, slowLabel, loadedLabel }: Load): LoadingSign {
  const isNoticed = useLasting(isLoading, UNNOTICED_TIME)
  const isSlow = useLasting(() => isNoticed.value, USUAL_TIME)
  const { words, isSpeaking, say, clear } = useSpokenLine()
  let isEndAwaited = false

  /**
   * Says how the load has ended to everyone who has heard about it.
   */
  function finish(): void {
    const result = loadedLabel()
    if (isEndAwaited && result) say(result)
    else isEndAwaited = false
  }

  watch(isLoading, (isLoadingNow) => (isLoadingNow ? clear() : finish()))
  watch(isNoticed, () => {
    isEndAwaited ||= isNoticed.value
  })
  watch(words, () => {
    if (words.value) isEndAwaited = false
  })

  const sentence = computed(() => {
    if (!isNoticed.value) return words.value
    return isSlow.value ? `${label()} ${slowLabel()}` : label()
  })
  return { sentence, isHidden: isSpeaking }
}
