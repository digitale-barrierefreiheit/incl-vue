<script setup lang="ts">
/**
 * Message that screen readers read out as soon as it appears, without interrupting. The paragraph
 * stays on the page without a message, because screen readers only notice changes in an element
 * that they know; it takes no room there until then.
 */
const { message } = defineProps<{
  /** Words of the message, or none as long as there is nothing to say. */
  message?: string
}>()
</script>

<template>
  <p role="status" :class="{ 'visually-hidden': !message }">{{ message }}</p>
</template>
