<script setup lang="ts" generic="T extends { slug: string }">
/**
 * Table that people only read. Where its columns have no room, its rows stand one below the other. The roles keep it a
 * table for screen readers then.
 */
import type { Column } from './columns.ts'

const { caption, columns, records } = defineProps<{
  /** Name of the table for screen readers. */
  caption: string
  /** Columns. The first one names the record of each row. */
  columns: Column[]
  /** One record for each row. */
  records: T[]
}>()

defineSlots<{
  /** Content of a cell. */
  cell(props: {
    /** Name by which the page knows the column. */
    column: string
    /** Record of the row. */
    record: T
  }): unknown
}>()
</script>

<template>
  <div class="table-scroll" role="region" tabindex="0" :aria-label="`Tabelle „${caption}“`">
    <table role="table">
      <thead role="rowgroup">
        <tr role="row">
          <th v-for="{ key, label, look } in columns" :key role="columnheader" :class="look">
            {{ label }}
          </th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        <tr v-for="record in records" :key="record.slug" role="row">
          <template v-for="({ key, label, look }, index) in columns" :key>
            <th v-if="index === 0" role="rowheader" scope="row" class="record-link">
              <slot name="cell" :column="key" :record />
            </th>
            <td v-else role="cell" :data-label="label" :class="look">
              <slot name="cell" :column="key" :record />
            </td>
          </template>
        </tr>
      </tbody>
    </table>
  </div>
</template>
