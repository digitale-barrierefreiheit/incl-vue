<script setup lang="ts">
/**
 * Checkbox that chooses all rows of a data table, right above their own checkboxes. While only a part of them is chosen,
 * it shows a dash.
 */
import { vEarlyChoices } from '../shared/early-choices.ts'
import { focusClickedRow } from '../shared/quiet-focus.ts'

const { label, isPartlyChosen } = defineProps<{
  /** Words of the checkbox. */
  label: string
  /** Whether some rows are chosen, but not all. */
  isPartlyChosen: boolean
}>()

/**
 * Whether all rows are chosen.
 */
const isChosen = defineModel<boolean>({ required: true })

defineSlots<{
  /** Link past the rows, if one has to stand here. */
  default(): unknown
}>()
</script>

<template>
  <div v-early-choices class="data-table-choose-all">
    <label class="field-choice" @click="focusClickedRow">
      <input
        v-model="isChosen"
        class="field-checkbox"
        type="checkbox"
        :indeterminate.prop="isPartlyChosen"
        @keydown.enter.prevent
      />
      {{ label }}
    </label>
    <slot />
  </div>
</template>
