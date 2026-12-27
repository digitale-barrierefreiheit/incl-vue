<script setup lang="ts">
/**
 * Options that people choose most often, and behind a title all others.
 */
import { computed, useId } from 'vue'
import type { DbfNouns } from '../shared/nouns.ts'
import { nameFirstOptions } from './list-words.ts'
import type { DbfSelectionOption } from './option.ts'
import OptionRest from './OptionRest.vue'
import OptionRows from './OptionRows.vue'

const { options, number, title, chosenValues, nouns, isSearching, clearings } = defineProps<{
  /** All options of the list. */
  options: DbfSelectionOption[]
  /** How many of them stand first. */
  number: number
  /** Title of these. Without one, the list says that they are frequent; an empty text leaves it out. */
  title?: string
  /** Values of everything that is chosen. */
  chosenValues: string[]
  /** What the options are called. */
  nouns: DbfNouns
  /** Whether people search in the list. */
  isSearching: boolean
  /** How often a button has cleared the form around the list. */
  clearings: number
}>()

/**
 * Options that stand first.
 */
const firstOptions = computed(() => options.slice(0, number))

/**
 * All others.
 */
const otherOptions = computed(() => options.slice(number))

/**
 * Title that says why these options stand first. Without any others, nobody asks.
 */
const shownTitle = computed(() =>
  otherOptions.value.length > 0 ? (title ?? nameFirstOptions(nouns)) : '',
)

/**
 * Id of the title, which names the group of these options.
 */
const titleId = useId()
</script>

<template>
  <p v-if="shownTitle" :id="titleId" class="selection-list-title">{{ shownTitle }}</p>
  <OptionRows
    :options="firstOptions"
    :role="shownTitle ? 'group' : undefined"
    :aria-labelledby="shownTitle ? titleId : undefined"
  />
  <OptionRest
    v-if="otherOptions.length > 0"
    :options="otherOptions"
    :chosen-values
    :nouns
    :is-searching
    :clearings
  />
</template>
