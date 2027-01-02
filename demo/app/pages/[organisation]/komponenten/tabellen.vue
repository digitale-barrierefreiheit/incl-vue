<script setup lang="ts">
/**
 * Table whose rows people sort and choose for an action. The list of defects shows one with filters.
 */
import { useOrganisationAddress } from '../../../organisations/use-organisation-address.ts'
import ShowcaseEntry from '../../../showcase/ShowcaseEntry.vue'

definePageMeta({ title: 'Tabellen' })

/**
 * Columns of the table.
 */
const COLUMNS = [
  { key: 'name', label: 'Seite', sortable: true },
  { key: 'bilder', label: 'Bilder', sortable: true, numeric: true },
  { key: 'felder', label: 'Felder', sortable: true, numeric: true },
]

/**
 * Pages of a website with the number of their pictures and fields.
 */
const RECORDS = [
  { id: 'start', name: 'Startseite', bilder: 12, felder: 1 },
  { id: 'termine', name: 'Termine', bilder: 4, felder: 3 },
  { id: 'ausweis', name: 'Ausweis beantragen', bilder: 0, felder: 9 },
  { id: 'kontakt', name: 'Kontakt', bilder: 2, felder: 5 },
]

/**
 * What people can do with the pages that they have chosen.
 */
const ACTIONS = [
  { name: 'print', label: 'Drucken', icon: 'print' },
  { name: 'download', label: 'Herunterladen', icon: 'download' },
]

/**
 * Order of the rows.
 */
const order = ref('name-aufsteigend')

/**
 * Pages that people have chosen.
 */
const chosen = ref<string[]>([])

/**
 * Title of the notice about the last action.
 */
const result = ref('')

/**
 * Says what would have happened.
 *
 * @param name - Name of the action.
 */
function act(name: string): void {
  const pages = chosen.value.length === 1 ? '1 Seite' : `${chosen.value.length} Seiten`
  result.value =
    name === 'print'
      ? `Eine App würde jetzt ${pages} drucken.`
      : `Eine App würde jetzt ${pages} herunterladen.`
}
</script>

<template>
  <div class="app-head"><h1>Tabellen</h1></div>
  <ShowcaseEntry name="Data Table">
    <DbfDataTable
      v-model:order="order"
      v-model:chosen="chosen"
      caption="Seiten der Website"
      :nouns="{ one: 'Seite', many: 'Seiten' }"
      none-chosen="Wähle mindestens eine Seite aus."
      :columns="COLUMNS"
      :records="RECORDS"
      :actions="ACTIONS"
      actions-at-top
      toolbar="in-blocks"
      stripes
      @action="act"
    />
    <DbfNotice
      type="info"
      live="polite"
      :open="result !== ''"
      :title="result"
      @update:open="result = ''"
    />
    <p>
      Eine Tabelle mit Filtern und mehreren Seiten findest du bei den
      <DbfLink :to="`${useOrganisationAddress().value}/maengel`">Mängeln</DbfLink>.
    </p>
  </ShowcaseEntry>
</template>
