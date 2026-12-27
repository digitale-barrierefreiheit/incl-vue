<script setup lang="ts">
/**
 * Region in which a notice about something that has gone wrong appears. It is there from the start, because screen
 * readers only notice changes in an element that they know, and read it out at once.
 */
import { provideNoticeRegion } from './notice-region.ts'

defineSlots<{
  /** The notice, or nothing. */
  default?(): unknown
}>()

provideNoticeRegion()
</script>

<template>
  <div aria-live="assertive"><slot /></div>
</template>
