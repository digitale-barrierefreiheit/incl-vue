<script setup lang="ts">
/**
 * All devices that the library lends.
 */
import { countThere, DEVICES } from '../../loans/loans.ts'
import { useLoans } from '../../loans/use-loans.ts'
import ReadingTable from '../../tables/ReadingTable.vue'

definePageMeta({ layout: 'small-app' })

/**
 * Columns of the list.
 */
const COLUMNS = [
  { key: 'name', label: 'Gerät' },
  { key: 'count', label: 'Vorhanden', look: 'numeric' as const },
  { key: 'there', label: 'Davon frei', look: 'numeric' as const },
]

/**
 * All loans.
 */
const { loans } = useLoans()

/**
 * Devices as the table shows them.
 */
const records = computed(() =>
  DEVICES.map((device) => ({
    ...device,
    slug: device.name,
    there: countThere(device, loans.value),
  })),
)

useHead({ title: 'Geräte' })
</script>

<template>
  <div class="app-head"><h1>Geräte</h1></div>
  <ReadingTable caption="Geräte" :columns="COLUMNS" :records="records">
    <template #cell="{ column, record }">
      {{ column === 'name' ? record.name : column === 'count' ? record.count : record.there }}
    </template>
  </ReadingTable>
</template>
