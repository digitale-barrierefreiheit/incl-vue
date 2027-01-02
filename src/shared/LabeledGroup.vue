<script setup lang="ts">
/**
 * Frame of a group: its question or name, its hint and its error message in the order in which
 * people need them, and below them the choices of the slot.
 */
import { vEarlyChoices } from './early-choices.ts'
import FieldNotes from './FieldNotes.vue'
import { LabelWords } from './LabelWords.ts'
import type { ElementAttributes } from './native-attributes.ts'
import { QuestionTitle } from './QuestionTitle.ts'

const {
  legend,
  hint,
  hintId,
  error,
  errorId,
  optional = false,
  asPageTitle = false,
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
    /**
     * Whether the legend is the title of the page.
     *
     * @default false
     */
    asPageTitle?: boolean
  }
>()

defineSlots<{
  /** Choices of the group. */
  default(): unknown
}>()
</script>

<template>
  <fieldset v-early-choices class="field-group">
    <legend class="field-legend">
      <QuestionTitle :as-page-title><LabelWords :words="legend" :optional /></QuestionTitle>
    </legend>
    <FieldNotes :hint :hint-id :error :error-id />
    <slot />
  </fieldset>
</template>
