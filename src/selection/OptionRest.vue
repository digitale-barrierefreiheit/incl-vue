<script setup lang="ts">
/**
 * Options behind a title, which opens them. While it is closed, those that are chosen show below it.
 */
import { computed, onMounted, shallowRef, watch } from 'vue'
import { ignoreHeldEnter } from '../shared/held-key.ts'
import type { DbfNouns } from '../shared/nouns.ts'
import UnfoldingArea from '../shared/UnfoldingArea.vue'
import { useKeptValues } from './kept-values.ts'
import { nameClosedRest, nameRest } from './list-words.ts'
import type { DbfSelectionOption } from './option.ts'
import OptionRows from './OptionRows.vue'

const { options, chosenValues, nouns, isSearching, clearings } = defineProps<{
  /** Options of the rest. */
  options: DbfSelectionOption[]
  /** Values of everything that is chosen in the whole list. */
  chosenValues: string[]
  /** What the options are called. */
  nouns: DbfNouns
  /** Whether people search in the list. */
  isSearching: boolean
  /** How often a button has cleared the form around the list. */
  clearings: number
}>()

/**
 * Whether people have opened the rest.
 */
const isUnfolded = shallowRef(false)

/**
 * Whether the rest is open. While people search, it is, and afterwards as it was before.
 */
const isOpen = computed({
  get: () => isSearching || isUnfolded.value,
  set: (isOpenNow) => {
    isUnfolded.value = isOpenNow
  },
})

/**
 * Values of the options that are chosen in the rest.
 */
const chosenRest = computed(() =>
  options.map(({ value }) => value).filter((value) => chosenValues.includes(value)),
)

/**
 * Values of the options whose rows show below the closed title.
 */
const keptValues = useKeptValues(
  () => chosenRest.value,
  () => [isOpen.value, clearings, options],
)

/**
 * Words of the title.
 */
const title = computed(() => {
  if (isOpen.value) return nameRest(options.length, nouns)
  const below = { chosen: chosenRest.value.length, rows: keptValues.value.length }
  return nameClosedRest(options.length, below, nouns)
})

/**
 * Opens the rest if something in it is chosen.
 */
function unfoldForChoice(): void {
  if (!isSearching && chosenRest.value.length > 0) isUnfolded.value = true
}

onMounted(() => {
  const showsPartOfClosedRest = CSS.supports('selector(::details-content)')
  if (showsPartOfClosedRest) return
  watch([() => isSearching, () => chosenRest.value.length], unfoldForChoice, { immediate: true })
})
</script>

<template>
  <UnfoldingArea v-model:open="isOpen" class="disclosure">
    <summary class="disclosure-title" @click.prevent="isOpen = !isOpen" @keydown="ignoreHeldEnter">
      {{ title }}
    </summary>
    <OptionRows :options :kept-values />
  </UnfoldingArea>
</template>
