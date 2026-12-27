<script setup lang="ts">
/**
 * Page with a data table on several pages. The app sorts it, and people delete documents and take them back. The actions
 * stand in a toolbar above the rows.
 */
import { COLUMNS, DOCUMENTS, DOCUMENTS_ON_PAGE, sortDocuments } from '../documents.ts'

/**
 * Address of the page.
 */
const route = useRoute()

/**
 * Router, which changes the address.
 */
const router = useRouter()

/**
 * Ids of the documents that people have deleted.
 */
const deletedIds = ref<string[]>([])

/**
 * Ids of the documents that they have chosen.
 */
const chosen = ref<string[]>([])

/**
 * Order of the documents. With another one, the table begins with its first page again.
 */
const order = computed({
  get: () => [route.query.sortierung].flat().at(-1) ?? 'datum-absteigend',
  set: (sortierung) => void router.replace({ query: { sortierung } }),
})

/**
 * Documents that are still there, in their order.
 */
const documents = computed(() =>
  sortDocuments(
    DOCUMENTS.filter(({ id }) => !deletedIds.value.includes(id)),
    order.value,
  ),
)

/**
 * How many pages there are.
 */
const pages = computed(() => Math.ceil(documents.value.length / DOCUMENTS_ON_PAGE))

/**
 * Number of the page.
 */
const page = computed(() => Number(route.query.page ?? 1))

/**
 * Documents on the page.
 */
const shownDocuments = computed(() =>
  documents.value.slice((page.value - 1) * DOCUMENTS_ON_PAGE, page.value * DOCUMENTS_ON_PAGE),
)

useHead({ title: () => `Deine Dokumente, Seite ${page.value} von ${pages.value}` })

/**
 * Does something with the chosen documents. All actions but one belong to a real app.
 *
 * @param name - Name of the action.
 */
function act(name: string): void {
  if (name === 'delete') deletedIds.value = [...deletedIds.value, ...chosen.value]
}

/**
 * Takes documents back.
 *
 * @param ids - Ids of the documents.
 */
function restore(ids: string[]): void {
  deletedIds.value = deletedIds.value.filter((id) => !ids.includes(id))
}

/**
 * Says how many documents are gone.
 *
 * @param count - How many.
 * @returns The title of the notice.
 */
function describeDeletion(count: number): string {
  return count === 1 ? '1 Dokument ist gelöscht.' : `${count} Dokumente sind gelöscht.`
}
</script>

<template>
  <h1>Deine Dokumente</h1>
  <DbfDataTable
    v-model:order="order"
    v-model:chosen="chosen"
    caption="Deine Dokumente"
    :nouns="{ one: 'Dokument', many: 'Dokumente' }"
    none-chosen="Wähle mindestens ein Dokument aus."
    :columns="COLUMNS"
    :records="shownDocuments"
    :found="documents.length"
    :page
    :pages
    :actions="[
      { name: 'download', label: 'Herunterladen', icon: 'download' },
      { name: 'print', label: 'Drucken', icon: 'print' },
      { name: 'delete', label: 'Löschen', icon: 'delete', startsGroup: true },
    ]"
    actions-at-top
    toolbar="in-blocks"
    @action="act"
  >
    <template #cell="{ column, record }">
      <DbfLink v-if="column === 'name'" to="/files">{{ record.name }}</DbfLink>
      <time v-else-if="column === 'datum'" :datetime="String(record.datum)">
        {{ String(record.datum).split('-').reverse().join('.') }}
      </time>
    </template>
    <template #deleted="{ ids }">
      <DbfNotice
        type="success"
        :heading-level="2"
        takes-focus
        :title="describeDeletion(ids.length)"
      >
        Gelöschte Dokumente liegen noch 30 Tage im Papierkorb.
        <template #actions>
          <DbfButton variant="secondary" @click="restore(ids)">Rückgängig machen</DbfButton>
        </template>
      </DbfNotice>
    </template>
    <template #pagination>
      <DbfPagination
        label="Seiten deiner Dokumente"
        :page
        :pages
        :to="(number) => `/documents?page=${number}&sortierung=${order}`"
      />
    </template>
  </DbfDataTable>
</template>
