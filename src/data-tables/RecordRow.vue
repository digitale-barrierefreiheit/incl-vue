<script setup lang="ts">
/**
 * Row of a data table with a record. Only its checkbox chooses it, not a click anywhere in the row.
 */
import { computed } from 'vue'
import { focusClickedRow } from '../shared/quiet-focus.ts'
import type { DbfDataTableColumn, DbfDataTableRecord } from './contents.ts'
import { isMissing } from './record-sorting.ts'
import { RecordCell } from './RecordCell.ts'
import { CHOICE_NAME } from './row-choice.ts'
import { NO_VALUE } from './table-words.ts'

const { record, columns, hasChoice } = defineProps<{
  /** Record that the row shows. */
  record: DbfDataTableRecord
  /** Columns in their order. */
  columns: DbfDataTableColumn[]
  /** Whether people can choose the row. */
  hasChoice: boolean
}>()

/**
 * Ids of all chosen records.
 */
const chosenIds = defineModel<string[]>('chosenIds', { required: true })

defineSlots<{
  /** What the app shows in a cell. */
  cell(props: {
    /** Key of the column. */
    column: string
    /** Record of the row. */
    record: DbfDataTableRecord
  }): unknown
}>()

/**
 * Name of the record, which is also that of its checkbox.
 */
const name = computed(() => {
  const value = columns[0] && record[columns[0].key]
  return isMissing(value) ? NO_VALUE : value
})
</script>

<template>
  <tr role="row">
    <td v-if="hasChoice" class="data-table-choice" role="cell">
      <label class="field-choice" @click="focusClickedRow">
        <input
          v-model="chosenIds"
          class="field-checkbox"
          type="checkbox"
          :name="CHOICE_NAME"
          :value="record.id"
          @keydown.enter.prevent
        />
        <span class="visually-hidden">{{ name }}</span>
      </label>
    </td>
    <template v-for="(column, position) in columns" :key="column.key">
      <RecordCell :column :record :is-name="position === 0">
        <slot name="cell" :column="column.key" :record />
      </RecordCell>
    </template>
  </tr>
</template>
