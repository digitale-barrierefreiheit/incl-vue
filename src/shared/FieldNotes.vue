<script setup lang="ts">
/**
 * Notes of a field or a group: first the hint and everything else that helps to answer, then what went wrong.
 */
const { hint, hintId, error, errorId } = defineProps<{
  /** Sentence that helps to answer. */
  hint?: string
  /** Id by which a control refers to the hint. */
  hintId: string
  /** What is wrong with the answer and how to correct it. */
  error?: string
  /** Id by which a control refers to the error message. */
  errorId: string
}>()

defineSlots<{
  /** What else helps to answer, such as the rules for a password. */
  default?(): unknown
}>()
</script>

<template>
  <p v-if="hint" :id="hintId" class="field-hint">{{ hint }}</p>
  <slot />
  <p v-if="error" :id="errorId" class="field-error">Fehler: {{ error }}</p>
</template>
