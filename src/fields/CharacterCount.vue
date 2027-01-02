<script setup lang="ts">
/**
 * Count below a text area with a limited length: how many characters are left, or how many are too
 * many. Everyone sees it change with every character. Screen readers find the same words on the page
 * and read them out only while people write there and make a pause.
 */
import { computed, ref, watch } from 'vue'
import { watchTyping } from '../shared/typing-watch.ts'
import { countCharactersLeft, describeCharactersLeft } from './character-count.ts'

const { area, text, limit } = defineProps<{
  /** Text area above the count, as soon as it stands on the page. */
  area: HTMLTextAreaElement | null
  /** Text in the model of the text area. */
  text: string
  /** Largest length of the text in characters. */
  limit: number
}>()

/**
 * Text that the count is about: programs for speech input may be ahead of the model.
 */
const countedText = ref(text)

/**
 * Number of characters that are left, below zero for a text that is too long.
 */
const charactersLeft = computed(() => countCharactersLeft(countedText.value, limit))

/**
 * Words of the count.
 */
const words = computed(() => describeCharactersLeft(charactersLeft.value))

/**
 * Whether the text is too long.
 */
const isExceeded = computed(() => charactersLeft.value < 0)

/**
 * Whether someone writes in the text area, so that screen readers read out new words.
 */
const isWriting = ref(false)

/**
 * Words that screen readers have read out since someone began to write.
 */
const spokenWords = ref('')

/**
 * Stops watching the text area.
 */
let stopWatching = (): void => undefined

/**
 * Counts the text that stands in the text area now.
 */
function countAgain(): void {
  countedText.value = area?.value ?? text
}

/**
 * Falls silent. Whoever reads the page still finds the count.
 */
function fallSilent(): void {
  stopWatching()
  countAgain()
  isWriting.value = false
}

/**
 * Reads the count out in every pause from now on. A text that is already too long is an exception: the
 * first pause reads it out even if nothing changes, because the error message only names the limit.
 *
 * @param writtenArea - Text area with the focus.
 */
function readOutInPauses(writtenArea: HTMLTextAreaElement): void {
  stopWatching()
  countAgain()
  spokenWords.value = isExceeded.value ? '' : words.value
  isWriting.value = true
  stopWatching = watchTyping(writtenArea, {
    onLook: countAgain,
    onPause: () => {
      spokenWords.value = words.value
    },
    onLeave: fallSilent,
  })
}

/**
 * Begins anew with a text area whose text or focus may have changed without an event.
 *
 * @param currentArea - Text area above the count.
 */
function beginAnew(currentArea: HTMLTextAreaElement): void {
  if (document.activeElement === currentArea) readOutInPauses(currentArea)
  else fallSilent()
}

/**
 * Follows a text area.
 *
 * @param followedArea - Text area above the count.
 * @returns Stops following.
 */
function follow(followedArea: HTMLTextAreaElement): () => void {
  const listeners = new AbortController()
  const { signal } = listeners
  const beginAfterReset = (): unknown => setTimeout(() => beginAnew(followedArea))
  followedArea.addEventListener('focus', () => readOutInPauses(followedArea), { signal })
  followedArea.addEventListener('blur', fallSilent, { signal })
  followedArea.form?.addEventListener('reset', beginAfterReset, { signal })
  window.addEventListener('pageshow', () => beginAnew(followedArea), { signal })
  beginAnew(followedArea)
  return () => {
    listeners.abort()
    stopWatching()
  }
}

watch(
  () => text,
  (changedText) => {
    countedText.value = changedText
  },
)

watch(
  () => area,
  (followedArea, _previousArea, onCleanup) => {
    if (followedArea) onCleanup(follow(followedArea))
  },
  { immediate: true, flush: 'post' },
)
</script>

<template>
  <p class="field-count" :class="{ 'field-count-exceeded': isExceeded }" aria-hidden="true">
    {{ words }}
  </p>
  <p class="visually-hidden" role="status" :aria-live="isWriting ? 'polite' : 'off'">
    {{ isWriting ? spokenWords : words }}
  </p>
</template>
