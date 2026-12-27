<script setup lang="ts">
/**
 * Box with all options that scrolls by itself. It ends in the middle of a row, and shows the row that people
 * need.
 */
import { onMounted, useTemplateRef, watch, type ComponentPublicInstance } from 'vue'
import { useBoxHeight } from './box-height.ts'
import { useBoxPlace } from './box-place.ts'
import { useRowSizes } from './box-rows.ts'
import type { DbfSelectionOption } from './option.ts'
import OptionRows from './OptionRows.vue'

const { options, words, clearings } = defineProps<{
  /** All options of the list. */
  options: DbfSelectionOption[]
  /** Words for which people search. */
  words: string
  /** How often a button has cleared the form around the list. */
  clearings: number
}>()

/**
 * Rows of the options.
 */
const rows = useTemplateRef<ComponentPublicInstance>('rows')

/**
 * Finds the box.
 *
 * @returns The element around the rows.
 */
const getBox = (): HTMLElement => rows.value!.$el as HTMLElement

/**
 * Cuts the last row of the box.
 */
const cutLastRow = useBoxHeight(getBox, () => words !== '')

/**
 * Place of the box, as long as the list itself decides it.
 */
const place = useBoxPlace(getBox)

/**
 * Follows the rows and the window.
 */
function follow(): void {
  cutLastRow()
  place.restore()
}

/**
 * Begins at the first row that a search has left. After a button has cleared the form, the box is as it was
 * when the page has opened.
 *
 * @param now - Words of the search, and how often the form has been cleared.
 * @param before - The same before the change.
 */
function beginAnew(now: [string, number], before: [string, number]): void {
  const isCleared = now[1] !== before[1]
  getBox().scrollTop = 0
  cutLastRow()
  if (isCleared) place.hold()
  else place.release()
}

onMounted(() => {
  const isInUse = getBox().scrollTop > 0 || getBox().contains(document.activeElement)
  cutLastRow()
  if (!isInUse) place.hold()
})
watch([() => words, () => clearings], beginAnew, { flush: 'post' })
useRowSizes(getBox, () => options, follow)
</script>

<template>
  <OptionRows ref="rows" :options tabindex="-1" v-on="place.listeners" />
</template>
