<script setup lang="ts">
/**
 * Button that shows only a symbol, for the few actions whose symbol everyone knows. Screen readers
 * read its name.
 */
import type { ButtonAttributes } from '../shared/native-attributes.ts'

const {
  icon,
  label,
  variant = 'quiet',
} = defineProps<
  ButtonAttributes & {
    /** Symbol that may stand without a word. */
    icon: 'close' | 'search' | 'print'
    /** Name of the action, for everyone who does not see the symbol. */
    label: string
    /**
     * Weight of the action.
     *
     * @default 'quiet'
     */
    variant?: 'secondary' | 'quiet'
  }
>()

const emit = defineEmits<{
  /** Someone activates the button. */
  click: [event: MouseEvent]
}>()
</script>

<template>
  <button type="button" :class="`button-${variant}`" @click="emit('click', $event)">
    <span :class="`icon icon-${icon}`" aria-hidden="true"></span>
    <span class="visually-hidden">{{ label }}</span>
  </button>
</template>
