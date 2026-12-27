/**
 * Invisible line on the page, an element with `role="status"`, from which screen readers read out a single
 * sentence about something that everyone else sees.
 *
 * @module
 */
import {
  onBeforeUnmount,
  shallowReadonly,
  shallowRef,
  toValue,
  type MaybeRefOrGetter,
  type Ref,
} from 'vue'

/**
 * Time in milliseconds by which a sentence comes later than everything else that changes on the page. Together
 * with other new words, some screen readers miss it.
 */
const DELAY = 150

/**
 * Time in milliseconds after which the line is empty again, so that nobody finds the sentence who reads on.
 */
const STAY = 5000

/**
 * Line that says something.
 */
export interface SpokenLine {
  /** What stands in the line now. */
  words: Readonly<Ref<string>>
  /** Whether the line says something or is about to do so. */
  isSpeaking: Readonly<Ref<boolean>>
  /** Says a sentence a moment later, as it is then, instead of any other that people have not heard yet. */
  say: (sentence: MaybeRefOrGetter<string>) => void
  /** Takes back what the line says or is about to say. */
  clear: () => void
}

/**
 * Gives a line to the component that is being set up. The component puts its words into an element that is on the
 * page from the start, because screen readers only notice changes in an element that they know.
 *
 * @param delay - Time in milliseconds by which every sentence comes later, such as a pause in which people have
 *   stopped writing.
 * @returns The line.
 */
export function useSpokenLine(delay = DELAY): SpokenLine {
  const words = shallowRef('')
  const isSpeaking = shallowRef(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  /**
   * Takes back what the line says or is about to say.
   */
  function clear(): void {
    clearTimeout(timer)
    words.value = ''
    isSpeaking.value = false
  }

  /**
   * Says a sentence, and empties the line again.
   *
   * @param sentence - The sentence.
   */
  function say(sentence: MaybeRefOrGetter<string>): void {
    clear()
    isSpeaking.value = true
    timer = setTimeout(() => {
      words.value = toValue(sentence)
      timer = setTimeout(clear, STAY)
    }, delay)
  }

  onBeforeUnmount(clear)
  return { words: shallowReadonly(words), isSpeaking: shallowReadonly(isSpeaking), say, clear }
}
