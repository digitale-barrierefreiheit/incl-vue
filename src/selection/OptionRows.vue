<script setup lang="ts">
/**
 * Rows of options, each with its checkbox or its radio button. A search leaves only what fits.
 */
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { focusClickedRow } from '../shared/quiet-focus.ts'
import type { DbfSelectionOption } from './option.ts'
import { useSharedRows } from './shared-rows.ts'

const { options, keptValues = [] } = defineProps<
  ElementAttributes & {
    /** Options in the order in which they stand in the list. */
    options: DbfSelectionOption[]
    /**
     * Values of the options that show as well while the rest around them is closed.
     *
     * @default []
     */
    keptValues?: string[]
  }
>()

/**
 * What the rows have in common with all others of the list.
 */
const { answer, isSingle, name, shownValues, connectInput } = useSharedRows()
</script>

<template>
  <div class="field-choices">
    <label
      v-for="{ value, label, synonyms } in options"
      :key="value"
      class="field-choice"
      :data-synonyms="synonyms?.join(' ') || undefined"
      :data-stays="keptValues.includes(value) || undefined"
      :data-does-not-fit="!shownValues.has(value) || undefined"
      @click="focusClickedRow"
    >
      <input
        v-bind="connectInput(value)"
        v-model="answer"
        :class="isSingle ? 'field-radio' : 'field-checkbox'"
        :type="isSingle ? 'radio' : 'checkbox'"
        :name
        :value
      />
      {{ label }}
    </label>
  </div>
</template>
