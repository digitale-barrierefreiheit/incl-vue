<script setup lang="ts">
/**
 * Entry of an inspection: what it is about, and which defects it has found.
 */
import { writeDate } from '../../../dates/dates.ts'
import { useDefects } from '../../../defects/use-defects.ts'
import { requireEntry } from '../../../frame/require-entry.ts'
import SuccessNotice from '../../../forms/SuccessNotice.vue'
import InspectionFacts from '../../../inspections/InspectionFacts.vue'
import { useInspections } from '../../../inspections/use-inspections.ts'
import { mayWrite } from '../../../organisations/organisations.ts'
import { useOrganisationAddress } from '../../../organisations/use-organisation-address.ts'
import { useOrganisation } from '../../../organisations/use-organisation.ts'
import ReportMaker from '../../../reports/ReportMaker.vue'
import ReadingTable from '../../../tables/ReadingTable.vue'

/**
 * Columns of the table with defects.
 */
const COLUMNS = [
  { key: 'name', label: 'Mangel' },
  { key: 'criterion', label: 'WCAG', look: 'identifier' as const },
  { key: 'found', label: 'Eingetragen am' },
]

/**
 * Organisation in which people work.
 */
const organisation = useOrganisation()

/**
 * Address of the organisation.
 */
const home = useOrganisationAddress()

/**
 * The inspection.
 */
const inspection = requireEntry(useInspections().current.value)

/**
 * All open defects.
 */
const { defects } = useDefects()

/**
 * Open defects that this inspection has found.
 */
const ownDefects = computed(() => defects.value.filter((one) => one.inspection === inspection.slug))
</script>

<template>
  <div class="app-head">
    <h1>{{ inspection.name }}</h1>
    <DbfCallToAction
      v-if="mayWrite(organisation!)"
      :to="`${home}/maengel/neu?pruefung=${inspection.slug}`"
    >
      Mangel eintragen
    </DbfCallToAction>
  </div>
  <SuccessNotice />
  <InspectionFacts :inspection />
  <h2>Offene Mängel</h2>
  <p v-if="ownDefects.length === 0">
    {{
      inspection.state === 'Abgeschlossen'
        ? 'Alle Mängel sind behoben.'
        : 'Noch ist kein Mangel eingetragen.'
    }}
  </p>
  <ReadingTable v-else caption="Offene Mängel" :columns="COLUMNS" :records="ownDefects">
    <template #cell="{ column, record }">
      <DbfLink v-if="column === 'name'" :to="`${home}/maengel/${record.slug}`">
        {{ record.name }}
      </DbfLink>
      <template v-else-if="column === 'criterion'">{{ record.criterion }}</template>
      <template v-else>{{ writeDate(record.found) }}</template>
    </template>
  </ReadingTable>
  <template v-if="mayWrite(organisation!)">
    <h2>Bericht</h2>
    <ReportMaker :inspection />
  </template>
</template>
