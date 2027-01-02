<script setup lang="ts">
/**
 * Line from which screen readers read what has changed in a password field. It is a component of its own, so that Vue does
 * not draw the input anew with every sentence. That would set back what a program for speech input has just written there
 * without telling the page.
 */
import type { SpokenLine } from '../shared/spoken-line.ts'

const { line } = defineProps<{
  /** What screen readers read out at the moment. */
  line: SpokenLine
}>()
</script>

<template>
  <p class="visually-hidden" role="status">{{ line.words }}</p>
</template>
