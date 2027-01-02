<script setup lang="ts">
/**
 * List of all inspections, in which people can search. The address says what they search for.
 */
import { useDefects } from '../../../defects/use-defects.ts'
import { writeDate } from '../../../dates/dates.ts'
import { useAddressQuery } from '../../../frame/use-address-query.ts'
import { findMatches } from '../../../inspections/inspections.ts'
import InspectionState from '../../../inspections/InspectionState.vue'
import { useInspections } from '../../../inspections/use-inspections.ts'
import { mayWrite } from '../../../organisations/organisations.ts'
import { useOrganisationAddress } from '../../../organisations/use-organisation-address.ts'
import { useOrganisation } from '../../../organisations/use-organisation.ts'
import ReadingTable from '../../../tables/ReadingTable.vue'

definePageMeta({ title: 'Prüfungen' })

/**
 * Columns of the list.
 */
const COLUMNS = [
  { key: 'name', label: 'Name' },
  { key: 'state', label: 'Stand' },
  { key: 'deadline', label: 'Frist' },
  { key: 'defects', label: 'Offene Mängel', look: 'numeric' as const },
]

/**
 * Organisation in which people work.
 */
const organisation = useOrganisation()

/**
 * Address of this list.
 */
const path = `${useOrganisationAddress().value}/pruefungen`

/**
 * All inspections.
 */
const { inspections } = useInspections()

/**
 * All open defects.
 */
const { defects } = useDefects()

/**
 * What the address says that people search for.
 */
const search = useAddressQuery('suche')

/**
 * Words for which they have searched.
 */
const words = computed(() => search.value[0] ?? '')

/**
 * What stands in the search field.
 */
const typedWords = ref(words.value)

/**
 * Inspections that fit the search.
 */
const matches = computed(() => findMatches(inspections.value, words.value))

watch(words, (latest) => {
  typedWords.value = latest
})

useHead({
  title: () => (words.value ? `Suche nach „${words.value}“ – Prüfungen` : 'Prüfungen'),
})

/**
 * Counts the open defects of an inspection.
 *
 * @param slug - Address of the inspection.
 * @returns How many there are.
 */
function countOpenDefects(slug: string): number {
  return defects.value.filter(({ inspection }) => inspection === slug).length
}

/**
 * Searches for the words in the field.
 */
function searchInspections(): void {
  void navigateTo({ path, query: { suche: typedWords.value || undefined } })
}
</script>

<template>
  <div class="app-head">
    <h1>Prüfungen</h1>
    <DbfCallToAction v-if="mayWrite(organisation!)" :to="`${path}/neu`">
      Prüfung anlegen
    </DbfCallToAction>
  </div>
  <p v-if="inspections.length === 0">
    Hier stehen einmal alle Prüfungen. Noch hat niemand eine angelegt.
  </p>
  <template v-else>
    <form class="field-with-action" role="search" @submit.prevent="searchInspections">
      <DbfTextField v-model="typedWords" label="Prüfungen suchen" name="suche" :size="32" />
      <DbfIconButton icon="search" label="Suchen" type="submit" variant="secondary" />
    </form>
    <div class="data-table-count" role="status">
      <p v-if="!words">{{ inspections.length }} Prüfungen</p>
      <p v-else-if="matches.length > 0">
        {{ matches.length }} von {{ inspections.length }} Prüfungen passen zu „{{ words }}“.
      </p>
      <p v-else>Keine Prüfung passt zu „{{ words }}“.</p>
      <DbfLink v-if="words" :to="path">Alle {{ inspections.length }} Prüfungen zeigen</DbfLink>
    </div>
    <ReadingTable
      v-if="matches.length > 0"
      caption="Prüfungen"
      :columns="COLUMNS"
      :records="matches"
    >
      <template #cell="{ column, record }">
        <DbfLink v-if="column === 'name'" :to="`${path}/${record.slug}`">
          {{ record.name }}
        </DbfLink>
        <InspectionState v-else-if="column === 'state'" :inspection="record" />
        <template v-else-if="column === 'deadline'">{{ writeDate(record.deadline) }}</template>
        <template v-else>{{ countOpenDefects(record.slug) }}</template>
      </template>
    </ReadingTable>
  </template>
</template>
