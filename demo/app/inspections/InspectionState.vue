<script setup lang="ts">
/**
 * State of an inspection, in a badge where people should notice it.
 */
import { describeState, type Inspection } from './inspections.ts'

const { inspection } = defineProps<{
  /** Inspection whose state is shown. */
  inspection: Inspection
}>()

/**
 * Words and badge of the state.
 */
const state = computed(() => describeState(inspection))
</script>

<template>
  <DbfBadge v-if="state.badge" :type="state.badge" hide-separator>{{ state.words }}</DbfBadge>
  <template v-else>{{ state.words }}</template>
</template>
