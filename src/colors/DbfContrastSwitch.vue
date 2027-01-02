<script setup lang="ts">
/**
 * Button for more contrast, which lets text, lines and symbols of the whole app stand out more. The header and the frame of
 * an app have it already; an app needs it only for another place, such as a page with settings.
 */
import ContrastButton from './ContrastButton.vue'

const { hideLabel = false } = defineProps<{
  /**
   * Whether the button shows a symbol instead of its words, which a tooltip then shows.
   *
   * @default false
   */
  hideLabel?: boolean
}>()
</script>

<template>
  <ContrastButton :shows="hideLabel ? 'symbol' : 'words'" />
</template>
