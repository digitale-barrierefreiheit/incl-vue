<script setup lang="ts">
/**
 * Table with all organisations for which Kim works, each a link to its overview.
 */
import ReadingTable from '../tables/ReadingTable.vue'
import { ORGANISATIONS } from './organisations.ts'

const { caption, showLastVisit = false } = defineProps<{
  /** Name of the table for screen readers. */
  caption: string
  /**
   * Whether a column says when Kim has opened an organisation last.
   *
   * @default false
   */
  showLastVisit?: boolean
}>()

/**
 * Columns of the table.
 */
const COLUMNS = [
  { key: 'name', label: 'Organisation' },
  { key: 'role', label: 'Deine Rolle' },
  { key: 'lastOpened', label: 'Zuletzt geöffnet' },
]
</script>

<template>
  <ReadingTable
    :caption
    :columns="showLastVisit ? COLUMNS : COLUMNS.slice(0, -1)"
    :records="ORGANISATIONS"
  >
    <template #cell="{ column, record }">
      <DbfLink v-if="column === 'name'" :to="`/${record.slug}`">{{ record.name }}</DbfLink>
      <template v-else-if="column === 'role'">{{ record.role }}</template>
      <template v-else>{{ record.lastOpened }}</template>
    </template>
  </ReadingTable>
</template>
