<script setup lang="ts">
/**
 * List of all open defects, which people filter and sort, and in which they close or delete several ones at once. The
 * address says what the list shows, so that everyone who opens it sees the same.
 */
import { writeDate } from '../../../dates/dates.ts'
import {
  countDefects,
  findDefects,
  SEVERITIES,
  sortDefects,
  type Defect,
} from '../../../defects/defects.ts'
import DeletionDialog from '../../../defects/DeletionDialog.vue'
import SeverityBadge from '../../../defects/SeverityBadge.vue'
import { useDefects } from '../../../defects/use-defects.ts'
import SuccessNotice from '../../../forms/SuccessNotice.vue'
import { useAddressQuery } from '../../../frame/use-address-query.ts'
import { mayWrite } from '../../../organisations/organisations.ts'
import { useOrganisationAddress } from '../../../organisations/use-organisation-address.ts'
import { useOrganisation } from '../../../organisations/use-organisation.ts'

definePageMeta({ title: 'Mängel' })

/**
 * How many defects stand on one page.
 */
const DEFECTS_ON_PAGE = 10

/**
 * Columns of the table.
 */
const COLUMNS = [
  { key: 'name', label: 'Mangel', sortable: true },
  { key: 'schwere', label: 'Schwere', sortable: true },
  { key: 'kriterium', label: 'WCAG', sortable: true },
  { key: 'gefunden', label: 'Eingetragen am', sortable: true },
]

/**
 * What people can do with the defects that they have chosen.
 */
const ACTIONS = [
  { name: 'fix', label: 'Als behoben markieren' },
  { name: 'remove', label: 'Löschen' },
]

/**
 * Organisation in which people work.
 */
const organisation = useOrganisation()

/**
 * Address of this list.
 */
const path = `${useOrganisationAddress().value}/maengel`

/**
 * All open defects and what people can do with them.
 */
const { defects, isFixed, fix, reopen, remove } = useDefects()

/**
 * Words in the address that people search for.
 */
const searchedWords = useAddressQuery('suche')

/**
 * Severities in the address.
 */
const searchedSeverities = useAddressQuery('schwere')

/**
 * Order in the address.
 */
const chosenOrder = useAddressQuery('sortierung')

/**
 * Number of the page in the address.
 */
const chosenPage = useAddressQuery('seite')

/**
 * What people enter into the filters. It has no effect before they apply it.
 */
const filters = reactive(readFilters())

/**
 * Addresses of the defects that they have chosen.
 */
const chosen = ref<string[]>([])

/**
 * Whether the question before the deletion is there.
 */
const isAsking = ref(false)

/**
 * Order of the list. With another one it begins with its first page again.
 */
const order = computed({
  get: () => chosenOrder.value.at(-1) ?? 'gefunden-absteigend',
  set: (sortierung) =>
    void navigateTo({ path, query: { ...describeFilters(), sortierung } }, { replace: true }),
})

/**
 * Defects that fit the filters, in their order.
 */
const matches = computed(() => sortDefects(findDefects(defects.value, readFilters()), order.value))

/**
 * How many pages the list has.
 */
const pages = computed(() => Math.max(1, Math.ceil(matches.value.length / DEFECTS_ON_PAGE)))

/**
 * Page of the list that people see.
 */
const page = computed(() => Math.min(Number(chosenPage.value[0] ?? 1) || 1, pages.value))

/**
 * Rows of this page.
 */
const records = computed(() =>
  matches.value
    .slice((page.value - 1) * DEFECTS_ON_PAGE, page.value * DEFECTS_ON_PAGE)
    .map(toRecord),
)

useHead({
  title: () => (pages.value > 1 ? `Mängel, Seite ${page.value} von ${pages.value}` : 'Mängel'),
})

/**
 * Reads the filters from the address.
 *
 * @returns Words and severities.
 */
function readFilters() {
  return { words: searchedWords.value[0] ?? '', severities: searchedSeverities.value }
}

/**
 * Writes the filters of the list as they stand in an address.
 *
 * @returns Words and severities, without those that are empty.
 */
function describeFilters() {
  const { words, severities } = readFilters()
  return { suche: words || undefined, schwere: severities }
}

/**
 * Turns a defect into a row of the table.
 *
 * @param defect - The defect.
 * @returns Its values by the names of the columns.
 */
function toRecord({ slug, name, severity, criterion, found }: Defect) {
  return { id: slug, name, schwere: severity, kriterium: criterion, gefunden: found }
}

/**
 * Writes the address of a page of this list.
 *
 * @param number - Number of the page.
 * @returns The address, which keeps filters and order.
 */
function addressOf(number: number): string {
  const query = { ...describeFilters(), sortierung: chosenOrder.value.at(-1), seite: number }
  return useRouter().resolve({ path, query }).fullPath
}

/**
 * Applies the filters.
 */
function applyFilters(): void {
  const { words, severities } = filters
  const query = {
    suche: words || undefined,
    schwere: severities,
    sortierung: chosenOrder.value.at(-1),
  }
  void navigateTo({ path, query })
}

/**
 * Does something with the chosen defects. Before they are deleted, it asks.
 *
 * @param name - Name of the action.
 */
function act(name: string): void {
  if (name === 'fix') fix(chosen.value)
  else isAsking.value = true
}

/**
 * Deletes the chosen defects after people have said yes.
 */
function removeChosen(): void {
  isAsking.value = false
  remove(chosen.value)
}

/**
 * Says what has happened to defects that are no longer in the list.
 *
 * @param ids - Their addresses.
 * @returns The title of the notice.
 */
function describeClosed(ids: string[]): string {
  const end = ids.every(isFixed) ? 'behoben.' : 'gelöscht.'
  return `${countDefects(ids.length)} ${ids.length === 1 ? 'ist' : 'sind'} ${end}`
}

watch([searchedWords, searchedSeverities], () => Object.assign(filters, readFilters()))
</script>

<template>
  <div class="app-head">
    <h1>Mängel</h1>
    <DbfCallToAction v-if="mayWrite(organisation!)" :to="`${path}/neu`">
      Mangel eintragen
    </DbfCallToAction>
  </div>
  <SuccessNotice />
  <p v-if="defects.length === 0">
    Hier stehen einmal alle offenen Mängel. Im Moment gibt es keinen.
  </p>
  <DbfDataTable
    v-else
    v-model:order="order"
    v-model:chosen="chosen"
    caption="Offene Mängel"
    :nouns="{ one: 'Mangel', many: 'Mängel' }"
    none-found="Kein Mangel passt zu deinen Filtern."
    none-chosen="Wähle mindestens einen Mangel aus."
    :columns="COLUMNS"
    :records
    :total="defects.length"
    :found="matches.length"
    :page
    :pages
    :all-to="path"
    :actions="ACTIONS"
    @filter="applyFilters"
    @action="act"
  >
    <template #filters>
      <DbfTextField v-model="filters.words" label="Mangel oder Nummer" name="suche" :size="20" />
      <DbfCheckboxGroup v-model="filters.severities" legend="Schwere" name="schwere">
        <DbfToggleButton v-for="severity in SEVERITIES" :key="severity" :value="severity">
          {{ severity }}
        </DbfToggleButton>
      </DbfCheckboxGroup>
    </template>
    <template #cell="{ column, record }">
      <DbfLink v-if="column === 'name'" :to="`${path}/${record.id}`">{{ record.name }}</DbfLink>
      <SeverityBadge
        v-else-if="column === 'schwere'"
        :severity="record.schwere as Defect['severity']"
      />
      <time v-else-if="column === 'gefunden'" :datetime="String(record.gefunden)">
        {{ writeDate(String(record.gefunden)) }}
      </time>
    </template>
    <template #deleted="{ ids }">
      <DbfNotice type="success" :heading-level="2" takes-focus :title="describeClosed(ids)">
        <template v-if="ids.every(isFixed)" #actions>
          <DbfButton variant="secondary" @click="reopen(ids)">Rückgängig machen</DbfButton>
        </template>
      </DbfNotice>
    </template>
    <template #pagination>
      <DbfPagination label="Seiten der Mängel" :page :pages :to="addressOf" />
    </template>
  </DbfDataTable>
  <DeletionDialog v-model:open="isAsking" :count="chosen.length" @delete="removeChosen" />
</template>
