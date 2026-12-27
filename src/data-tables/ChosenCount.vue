<script setup lang="ts">
/**
 * Says beside the actions of a data table how many rows are chosen. It always has room for its longest words: with the
 * first choice, no button may come under the finger that has just chosen.
 */
import { onMounted, shallowRef } from 'vue'
import type { DbfNouns } from '../shared/nouns.ts'
import { describeChoice } from './table-words.ts'

const { count, rowCount, nouns } = defineProps<{
  /** How many rows are chosen. */
  count: number
  /** How many rows people can choose. */
  rowCount: number
  /** What the records are called. */
  nouns: DbfNouns
}>()

/**
 * Whether the number is known. Nobody counts without JavaScript, and an action would refer to a wrong number then.
 */
const isKnown = shallowRef(false)

onMounted(() => {
  isKnown.value = true
})
</script>

<template>
  <p
    class="data-table-chosen"
    :data-words-one="isKnown ? describeChoice(1, nouns) : undefined"
    :data-words-all="isKnown ? describeChoice(rowCount, nouns) : undefined"
  >
    <span v-if="isKnown">{{ describeChoice(count, nouns) }}</span>
  </p>
</template>
