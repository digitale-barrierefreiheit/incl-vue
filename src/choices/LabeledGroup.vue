<script setup lang="ts">
/**
 * Frame of a group: its question or name, its hint and its error message in the order in which
 * people need them, and below them the choices of the slot.
 */
import { vEarlyChoices } from '../shared/early-choices.ts'
import FieldNotes from '../shared/FieldNotes.vue'
import { LabelWords } from '../shared/LabelWords.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'

const {
  legend,
  hint,
  hintId,
  error,
  errorId,
  optional = false,
} = defineProps<
  ElementAttributes & {
    /** Question or name of the group. */
    legend: string
    /** Sentence that helps to answer. */
    hint?: string
    /** Id of the hint. */
    hintId: string
    /** What is wrong with the answer and how to correct it. */
    error?: string
    /** Id of the error message. */
    errorId: string
    /**
     * Whether people may leave the question unanswered.
     *
     * @default false
     */
    optional?: boolean
  }
>()

defineSlots<{
  /** Choices of the group. */
  default(): unknown
}>()
</script>

<template>
  <fieldset v-early-choices class="field-group">
    <legend class="field-legend"><LabelWords :words="legend" :optional /></legend>
    <FieldNotes :hint :hint-id :error :error-id />
    <slot />
  </fieldset>
</template>
