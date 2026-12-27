<script setup lang="ts">
/**
 * Table with the records, a row for each. A notice about deleted ones has a row of its own.
 */
import { computed, useTemplateRef } from 'vue'
import { vEarlyChoices } from '../shared/early-choices.ts'
import ColumnHeads from './ColumnHeads.vue'
import type { DbfDataTableColumn, DbfDataTableRecord } from './contents.ts'
import type { TableRow } from './deleted-rows.ts'
import RecordRow from './RecordRow.vue'
import { useScrollingRegion } from './scrolling-region.ts'

const { caption, columns, rows, order, formId, hasChoice } = defineProps<{
  /** What the table lists, for screen readers. */
  caption: string
  /** Columns in their order. */
  columns: DbfDataTableColumn[]
  /** Rows in their order. */
  rows: TableRow[]
  /** Order in which the rows stand, as in the address. */
  order: string
  /** Id of the form that sorts the table without JavaScript. */
  formId: string
  /** Whether people can choose rows. */
  hasChoice: boolean
}>()

const emit = defineEmits<{
  /** Someone wants the rows in this order. */
  sort: [order: string]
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
  /** Notice about deleted records. */
  deleted(props: {
    /** Ids of the records. */
    ids: string[]
  }): unknown
}>()

/**
 * Whether people can sort by a column.
 */
const canSort = computed(() => columns.some(({ sortable }) => sortable))

/**
 * How many cells a row has.
 */
const cellCount = computed(() => columns.length + Number(hasChoice))

/**
 * Whether the table needs a stop of the Tab key, because it scrolls to the side.
 */
const isReachable = useScrollingRegion(useTemplateRef<HTMLElement>('region'))
</script>

<template>
  <div
    ref="region"
    v-early-choices
    class="table-scroll"
    :role="isReachable ? 'region' : undefined"
    :aria-label="isReachable ? caption : undefined"
    :tabindex="isReachable ? 0 : undefined"
  >
    <table class="data-table-records" role="table">
      <caption class="visually-hidden">
        {{
          caption
        }}.<span v-if="canSort" class="data-table-sort-hint">
          Die Buttons in der ersten Zeile sortieren die Tabelle.</span
        >
      </caption>
      <ColumnHeads :columns :order :form-id :has-choice @sort="emit('sort', $event)" />
      <tbody role="rowgroup">
        <template
          v-for="{ record, deletion } in rows"
          :key="record ? `record ${record.id}` : `deleted ${deletion?.ids}`"
        >
          <RecordRow v-if="record" v-model:chosen-ids="chosenIds" :record :columns :has-choice>
            <template #cell="cell"><slot name="cell" v-bind="cell" /></template>
          </RecordRow>
          <tr v-else role="row">
            <td :colspan="cellCount" role="cell"><slot name="deleted" :ids="deletion!.ids" /></td>
          </tr>
        </template>
      </tbody>
    </table>
  </div>
</template>
