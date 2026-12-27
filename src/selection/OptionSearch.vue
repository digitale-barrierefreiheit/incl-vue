<script setup lang="ts">
/**
 * Search above the options of a list. It only helps to find them, so it has no name and a form does not
 * send its words.
 */
import { onMounted, useTemplateRef, watch } from 'vue'
import type { ElementAttributes } from '../shared/native-attributes.ts'

const { id, label } = defineProps<
  ElementAttributes & {
    /** Id of the field. */
    id: string
    /** Label of the field, such as „Sprache suchen“. */
    label: string
  }
>()

/**
 * Words that people search for, without the space around them.
 */
const words = defineModel<string>({ required: true })

/**
 * Field for the words.
 */
const field = useTemplateRef<HTMLInputElement>('field')

/**
 * Reads the words from the field, also those that people have written before the scripts arrived.
 * `v-model` on the field would wait for the end of a word that the keyboard composes, as on Android.
 */
function readWords(): void {
  words.value = field.value!.value.trim()
}

/**
 * Writes words into the field that the list has changed itself.
 *
 * @param changedWords - The words.
 */
function writeWords(changedWords: string): void {
  if (field.value!.value.trim() !== changedWords) field.value!.value = changedWords
}

onMounted(readWords)
watch(words, writeWords)
</script>

<template>
  <div class="field selection-list-search">
    <label class="field-label" :for="id">{{ label }}</label>
    <input
      :id
      ref="field"
      class="field-input"
      autocomplete="off"
      spellcheck="false"
      @input="readWords"
      @keydown.enter.prevent
    />
  </div>
</template>
