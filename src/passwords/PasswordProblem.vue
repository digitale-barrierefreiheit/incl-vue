<script setup lang="ts">
/**
 * Sentence below a password that the system does not take, whatever else people write. It comes at once and into view, but
 * the input in which they write comes first.
 */
import { useTemplateRef, watch } from 'vue'
import { bringIntoView } from '../shared/bring-into-view.ts'

const { sentence, input } = defineProps<{
  /** What to write instead, or nothing as long as the system takes every letter. */
  sentence: string
  /** Input with the password, as soon as it stands on the page. */
  input: HTMLInputElement | null
}>()

/**
 * Paragraph with the sentence. It takes no room while it is empty.
 */
const line = useTemplateRef<HTMLElement>('line')

watch(
  () => sentence,
  () => {
    if (input && input === document.activeElement)
      [line.value!, input].forEach((part) => bringIntoView(part))
  },
  { flush: 'post' },
)
</script>

<template>
  <p ref="line" class="field-problem">{{ sentence }}</p>
</template>
