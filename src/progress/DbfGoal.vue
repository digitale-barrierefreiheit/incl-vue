<script setup lang="ts">
/**
 * Goal: how much of something has come together, such as donations, with a large number and a bar or a ring.
 */
import { computed } from 'vue'
import type { ElementAttributes } from '../shared/native-attributes.ts'

const {
  reached,
  target,
  ring = false,
} = defineProps<
  ElementAttributes & {
    /** How much has come together. */
    reached: number
    /** How much it shall be. */
    target: number
    /**
     * Whether the goal shows the ring of the logo instead of a bar.
     *
     * @default false
     */
    ring?: boolean
  }
>()

defineSlots<{
  /** The large number with its unit. */
  value(): unknown
  /** How much it shall be, and what for. */
  default(): unknown
}>()

/**
 * Number of segments of the ring.
 */
const SEGMENTS = 9

/**
 * How many segments are filled. One that is not whole stays empty.
 */
const filledSegments = computed(() => Math.min(Math.floor((reached * SEGMENTS) / target), SEGMENTS))
</script>

<template>
  <div v-if="ring" class="goal goal-with-ring">
    <span class="goal-ring" :data-filled="filledSegments" aria-hidden="true"></span>
    <div>
      <p class="goal-value"><slot name="value" /></p>
      <p class="goal-label"><slot /></p>
    </div>
  </div>
  <div v-else class="goal">
    <p class="goal-value"><slot name="value" /></p>
    <progress class="progress-bar" :max="target" :value="reached" aria-hidden="true"></progress>
    <p class="goal-label"><slot /></p>
  </div>
</template>
