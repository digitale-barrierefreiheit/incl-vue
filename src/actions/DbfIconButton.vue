<script setup lang="ts">
/**
 * Button that shows only a symbol, for the few actions whose symbol everyone knows. Screen readers
 * read its name, and a tooltip shows it to everyone else.
 */
import { rememberActions } from '../shared/last-action.ts'
import type { ButtonAttributes } from '../shared/native-attributes.ts'
import { useTooltips } from '../tooltips/use-tooltips.ts'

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

rememberActions()
useTooltips()
</script>

<template>
  <button
    type="button"
    class="button-icon-only"
    :class="`button-${variant}`"
    @click="emit('click', $event)"
  >
    <span :class="`icon icon-${icon}`" aria-hidden="true"></span>
    <span class="visually-hidden">{{ label }}</span>
  </button>
</template>
