<script setup lang="ts">
/**
 * Names of the columns of a data table. That of a column by which people can sort is a button.
 */
import { ignoreHeldEnter } from '../shared/held-key.ts'
import type { DbfDataTableColumn } from './contents.ts'
import { nextOrder, ORDER_NAME, readOrder } from './sort-order.ts'

const { columns, order, formId, hasChoice } = defineProps<{
  /** Columns in their order. */
  columns: DbfDataTableColumn[]
  /** Order in which the rows stand. */
  order: string
  /** Id of the form that sorts the table without JavaScript. */
  formId: string
  /** Whether a column with checkboxes stands before all others. */
  hasChoice: boolean
}>()

const emit = defineEmits<{
  /** Someone wants the rows in this order. */
  sort: [order: string]
}>()

/**
 * Says whether the rows stand in the order of a column.
 *
 * @param column - Column of the table.
 * @returns The value for `aria-sort`, or `undefined` if another column decides.
 */
function readDirection(column: DbfDataTableColumn): 'ascending' | 'descending' | undefined {
  const sortOrder = readOrder(order, columns)
  if (sortOrder?.column.key !== column.key) return undefined
  return sortOrder.isDescending ? 'descending' : 'ascending'
}
</script>

<template>
  <thead role="rowgroup">
    <tr role="row">
      <th v-if="hasChoice" class="data-table-choice" scope="col" role="columnheader">
        <span class="visually-hidden">Auswahl</span>
      </th>
      <th
        v-for="column in columns"
        :key="column.key"
        scope="col"
        role="columnheader"
        :class="{ numeric: column.numeric }"
        :aria-sort="readDirection(column)"
      >
        <button
          v-if="column.sortable"
          type="submit"
          :form="formId"
          class="data-table-sort"
          :name="ORDER_NAME"
          :value="nextOrder(column.key, order)"
          @click.prevent="emit('sort', nextOrder(column.key, order))"
          @keydown="ignoreHeldEnter"
        >
          {{ column.label }}
        </button>
        <template v-else>{{ column.label }}</template>
      </th>
    </tr>
  </thead>
</template>
