<script setup lang="ts">
/**
 * List of all reports.
 */
import { writeDate } from '../../../dates/dates.ts'
import { useOrganisationAddress } from '../../../organisations/use-organisation-address.ts'
import { useReports } from '../../../reports/use-reports.ts'
import ReadingTable from '../../../tables/ReadingTable.vue'

definePageMeta({ title: 'Berichte' })

/**
 * Columns of the list.
 */
const COLUMNS = [
  { key: 'name', label: 'Bericht' },
  { key: 'created', label: 'Erstellt am' },
  { key: 'defectCount', label: 'Offene Mängel', look: 'numeric' as const },
]

/**
 * Address of the organisation.
 */
const home = useOrganisationAddress().value

/**
 * All reports.
 */
const { reports } = useReports()
</script>

<template>
  <div class="app-head"><h1>Berichte</h1></div>
  <p>
    Einen neuen Bericht erstellst du auf der Seite einer
    <DbfLink :to="`${home}/pruefungen`">Prüfung</DbfLink>.
  </p>
  <ReadingTable v-if="reports.length > 0" caption="Berichte" :columns="COLUMNS" :records="reports">
    <template #cell="{ column, record }">
      <DbfLink v-if="column === 'name'" :to="`${home}/berichte/${record.slug}`">
        {{ record.name }}
      </DbfLink>
      <template v-else-if="column === 'created'">{{ writeDate(record.created) }}</template>
      <template v-else>{{ record.defectCount }}</template>
    </template>
  </ReadingTable>
  <p v-else>Hier stehen einmal alle Berichte. Noch hat niemand einen erstellt.</p>
</template>
