<script setup lang="ts">
/**
 * How much a defect matters. Only what stops people has a badge, so that it stands out.
 */
import type { Defect } from './defects.ts'

const { severity } = defineProps<{
  /** How much the defect matters. */
  severity: Defect['severity']
}>()
</script>

<template>
  <DbfBadge v-if="severity === 'Hoch'" type="warning" hide-separator>{{ severity }}</DbfBadge>
  <template v-else>{{ severity }}</template>
</template>
