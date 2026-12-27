<script setup lang="ts">
/**
 * Button that leads through a carousel, as an arrow or with words. At the end it stays in its place and keeps the focus,
 * and the number of the item says why it leads no further.
 */
import { useTooltips } from '../tooltips/use-tooltips.ts'

const {
  label,
  back = false,
  words = false,
  reasonId,
} = defineProps<{
  /** Name of the button. */
  label: string
  /**
   * Whether the button leads back.
   *
   * @default false
   */
  back?: boolean
  /**
   * Whether the name shows, and not an arrow.
   *
   * @default false
   */
  words?: boolean
  /** Id of what says why the button is not available, as long as it is not. */
  reasonId?: string
}>()

useTooltips()
</script>

<template>
  <button
    type="button"
    class="button-secondary"
    :class="words ? { 'button-backward': back } : 'button-icon-only'"
    :aria-disabled="Boolean(reasonId) || undefined"
    :aria-describedby="reasonId"
  >
    <template v-if="words">{{ label }}</template>
    <template v-else>
      <span :class="`icon icon-${back ? 'back' : 'forward'}`" aria-hidden="true"></span>
      <span class="visually-hidden">{{ label }}</span>
    </template>
  </button>
</template>
