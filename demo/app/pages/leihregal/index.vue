<script setup lang="ts">
/**
 * First page of the small app: all devices that people have borrowed.
 */
import { writeDate } from '../../dates/dates.ts'
import SuccessNotice from '../../forms/SuccessNotice.vue'
import { isLate } from '../../loans/loans.ts'
import { useLoans } from '../../loans/use-loans.ts'
import ReadingTable from '../../tables/ReadingTable.vue'

definePageMeta({ layout: 'small-app' })

/**
 * Columns of the list.
 */
const COLUMNS = [
  { key: 'device', label: 'Gerät' },
  { key: 'card', label: 'Ausweis', look: 'identifier' as const },
  { key: 'deadline', label: 'Zurück bis' },
  { key: 'state', label: 'Stand' },
]

/**
 * All loans.
 */
const { loans } = useLoans()

useHead({ title: 'Ausleihen' })
</script>

<template>
  <div class="app-head">
    <h1>Ausleihen</h1>
    <DbfCallToAction to="/leihregal/neu">Ausleihe eintragen</DbfCallToAction>
  </div>
  <SuccessNotice />
  <p class="app-count">{{ loans.length }} Ausleihen</p>
  <ReadingTable caption="Ausleihen" :columns="COLUMNS" :records="loans">
    <template #cell="{ column, record }">
      <template v-if="column === 'device'">{{ record.device }}</template>
      <template v-else-if="column === 'card'">{{ record.card }}</template>
      <template v-else-if="column === 'deadline'">{{ writeDate(record.deadline) }}</template>
      <DbfBadge v-else-if="isLate(record)" type="warning" hide-separator>Überfällig</DbfBadge>
      <template v-else>Ausgeliehen</template>
    </template>
  </ReadingTable>
</template>
