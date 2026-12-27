<script setup lang="ts">
/**
 * Page with a long data table that people sort, filter and choose from. The address says what it shows, so that it also
 * works without JavaScript, and everyone who opens the address sees the same.
 */
import { COLUMNS, CRITERIA, findCriteria } from '../criteria.ts'

/**
 * Address of the page.
 */
const route = useRoute()

/**
 * Router, which changes the address.
 */
const router = useRouter()

/**
 * What people enter into the filters. It has no effect before they apply it.
 */
const filters = reactive(readFilters())

/**
 * Criteria that fit the filters in the address.
 */
const criteria = computed(() => {
  const { words, levels } = readFilters()
  return findCriteria(words, levels)
})

/**
 * Order of the table.
 */
const order = computed({
  get: () => readQuery('sortierung').at(-1) ?? 'kriterium-aufsteigend',
  set: (sortierung) => void router.replace({ query: { ...route.query, sortierung } }),
})

/**
 * Numbers of the criteria that people have chosen.
 */
const chosen = ref<string[]>([])

/**
 * Numbers of the criteria on the last checklist.
 */
const checklist = ref<string[]>([])

useHead({
  title: () => `${criteria.value.length} von ${CRITERIA.length} Kriterien – Erfolgskriterien`,
})

/**
 * Reads all values of a field from the address.
 *
 * @param name - Name of the field.
 * @returns The values.
 */
function readQuery(name: string): string[] {
  return [route.query[name] ?? []].flat().map(String)
}

/**
 * Reads the filters from the address.
 *
 * @returns Part of a name, and the levels.
 */
function readFilters() {
  return { words: readQuery('suche')[0] ?? '', levels: readQuery('stufe') }
}

/**
 * Applies the filters.
 */
function applyFilters(): void {
  const { words: suche, levels: stufe } = filters
  void router.push({ query: { suche, stufe, sortierung: order.value } })
}

watch(
  () => route.query,
  () => Object.assign(filters, readFilters()),
)
</script>

<template>
  <h1>Erfolgskriterien</h1>
  <p>Wähle aus, was du prüfen willst.</p>
  <DbfNotice
    v-if="checklist.length > 0"
    type="success"
    live="polite"
    :title="`Deine Prüfliste ist fertig: ${checklist.join(', ')}`"
  />
  <DbfDataTable
    v-model:order="order"
    v-model:chosen="chosen"
    caption="Erfolgskriterien der WCAG 2.2"
    :nouns="{ one: 'Kriterium', many: 'Kriterien' }"
    none-found="Kein Kriterium passt zu deinen Filtern."
    none-chosen="Wähle mindestens ein Kriterium aus."
    :columns="COLUMNS"
    :records="criteria"
    :total="CRITERIA.length"
    all-to="/criteria"
    :actions="[{ name: 'print', label: 'Prüfliste drucken' }]"
    @filter="applyFilters"
    @action="checklist = [...chosen]"
  >
    <template #filters>
      <DbfTextField v-model="filters.words" label="Name oder Nummer" name="suche" :size="20" />
      <DbfCheckboxGroup v-model="filters.levels" legend="Stufe" name="stufe">
        <DbfToggleButton value="A">A</DbfToggleButton>
        <DbfToggleButton value="AA">AA</DbfToggleButton>
        <DbfToggleButton value="AAA">AAA</DbfToggleButton>
      </DbfCheckboxGroup>
    </template>
  </DbfDataTable>
</template>
