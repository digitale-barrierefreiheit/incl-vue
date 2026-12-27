<script setup lang="ts">
/**
 * Cross in the corner of a dialog, which does the same as „Abbrechen“. A tooltip shows its name.
 */
import { useTooltips } from '../tooltips/use-tooltips.ts'

const { label } = defineProps<{
  /** Name of the cross. */
  label: string
}>()

const emit = defineEmits<{
  /** Someone closes the dialog. */
  close: []
}>()

useTooltips()
</script>

<template>
  <button type="button" class="button-quiet dialog-close" @click="emit('close')">
    <span class="icon icon-close" aria-hidden="true"></span>
    <span class="visually-hidden">{{ label }}</span>
  </button>
</template>
