<script setup lang="ts">
/**
 * Heading of a notice that stands on its own. It starts with the word of the type, so that people who
 * jump from heading to heading hear at once what the notice is about.
 */
import type { HeadingLevel } from '../shared/heading.ts'

const {
  label,
  title,
  headingLevel,
  takesFocus = false,
} = defineProps<{
  /** Word of the type. */
  label: string
  /** Title of the notice. */
  title: string
  /** Level of the heading. */
  headingLevel: HeadingLevel
  /**
   * Whether the focus can go to the heading.
   *
   * @default false
   */
  takesFocus?: boolean
}>()
</script>

<template>
  <component :is="`h${headingLevel}`" class="notice-title" :tabindex="takesFocus ? -1 : undefined">
    <span class="notice-label">{{ label }}<span class="visually-hidden">:</span></span>
    {{ title }}
  </component>
</template>
