<script setup lang="ts">
/**
 * Badge: a small label with a word right behind a name, for an entry of a list that is different from the others
 * now, such as an event that is fully booked. Leave no space and no line break before it.
 */
import type { ElementAttributes } from '../shared/native-attributes.ts'
import BadgeSeparator from './BadgeSeparator.vue'

defineOptions({ inheritAttrs: false })

const {
  type = 'quiet',
  square = false,
  hideSeparator = false,
} = defineProps<
  ElementAttributes & {
    /**
     * Weight of the badge, or the color of a notice of this type. An app shows everything that changes plans in
     * the same way.
     *
     * @default 'quiet'
     */
    type?:
      | 'quiet'
      | 'emphasis'
      | 'emphasis-in-frame'
      | 'emphasis-filled'
      | 'error'
      | 'warning'
      | 'info'
      | 'success'
      | 'important'
    /**
     * Whether the badge has corners, so that nobody takes it for a toggle button.
     *
     * @default false
     */
    square?: boolean
    /**
     * Whether the comma is missing, for a badge that stands alone in the cell of a table.
     *
     * @default false
     */
    hideSeparator?: boolean
  }
>()

defineSlots<{
  /** One word, or two at most. */
  default(): unknown
}>()
</script>

<template>
  <BadgeSeparator v-if="!hideSeparator" />
  <span
    v-bind="$attrs"
    class="badge"
    :class="{ [`badge-${type}`]: type !== 'quiet', 'badge-square': square }"
  >
    <slot />
  </span>
</template>
