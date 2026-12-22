<script setup lang="ts">
/**
 * Hint and error message of a field or a group: first what helps to answer, then what went wrong.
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
</script>

<template>
  <p v-if="hint" :id="hintId" class="field-hint">{{ hint }}</p>
  <p v-if="error" :id="errorId" class="field-error">Fehler: {{ error }}</p>
</template>
