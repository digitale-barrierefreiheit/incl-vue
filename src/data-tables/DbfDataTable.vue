<script setup lang="ts">
/**
 * Data table: many records of one kind in rows and columns. People sort and filter them, and choose several to do
 * something with all of them at once.
 */
import { computed, nextTick, useId, useTemplateRef } from 'vue'
import { warnWhen } from '../shared/developer-warnings.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import type { DbfNouns } from '../shared/nouns.ts'
import { focusFirstAction } from './action-view.ts'
import AllRowsChoice from './AllRowsChoice.vue'
import type { DbfDataTableAction, DbfDataTableColumn, DbfDataTableRecord } from './contents.ts'
import { useKeptChoice } from './kept-choice.ts'
import { useLostChoice } from './lost-choice.ts'
import RecordCount from './RecordCount.vue'
import RecordFilters from './RecordFilters.vue'
import RecordSorting from './RecordSorting.vue'
import RecordTable from './RecordTable.vue'
import { useChoiceOfAll } from './row-choice.ts'
import RowActions from './RowActions.vue'
import { RowForm } from './RowForm.ts'
import { listOrders, readOrder } from './sort-order.ts'
import { useTableEdges } from './table-edges.ts'
import { useTableRows } from './table-rows.ts'
import { useTableSorting } from './table-sorting.ts'
import { describeRecords, nameAllRecords, nameChoiceOfAll } from './table-words.ts'

const {
  caption,
  nouns,
  columns,
  records,
  total,
  found,
  page = 1,
  pages = 1,
  allTo,
  noneFound,
  noneChosen,
  actions = [],
  actionsAtTop = false,
  toolbar,
  stripes = false,
} = defineProps<
  ElementAttributes & {
    /** What the table lists, for screen readers. */
    caption: string
    /** What the records are called, such as „Kriterium“ and „Kriterien“. */
    nouns: DbfNouns
    /** Columns in their order. The first one names the record. */
    columns: DbfDataTableColumn[]
    /** Records that the table shows, in any order if there is only one page. */
    records: DbfDataTableRecord[]
    /** How many records there are altogether. Without it, the table only knows those that it shows. */
    total?: number
    /** How many records fit the filters if there are several pages. */
    found?: number
    /** Which page the table shows if there are several. */
    page?: number
    /** How many pages there are. */
    pages?: number
    /** Address of the table without filters. A link leads there as long as filters hide records. */
    allTo?: string
    /** Sentence that people read when no record fits the filters. */
    noneFound?: string
    /** What people have to do before an action if nothing is chosen, without the word “Fehler:”. */
    noneChosen?: string
    /**
     * What people can do with the chosen rows. Without actions, nobody can choose any.
     *
     * @default []
     */
    actions?: DbfDataTableAction[]
    /**
     * Whether the actions stand above the rows instead of below them.
     *
     * @default false
     */
    actionsAtTop?: boolean
    /** Look of the toolbar in which the actions stand. Without it, they stand alone. */
    toolbar?: 'separate' | 'in-blocks' | 'in-frame'
    /**
     * Whether every other row is tinted instead of lines between the rows.
     *
     * @default false
     */
    stripes?: boolean
  }
>()

/**
 * Order of the rows, written as in the address of the page, such as `stufe-absteigend`.
 */
const order = defineModel<string>('order', { required: true })

/**
 * Ids of the chosen rows.
 */
const chosenIds = defineModel<string[]>('chosen', { default: () => [] })

const emit = defineEmits<{
  /** Someone wants to see the records that fit the filters. */
  filter: []
  /** Someone wants to do something with the chosen rows. The event carries the name of the action. */
  action: [name: string]
}>()

const slots = defineSlots<{
  /** Fields of the filter, three at most. */
  filters?(): unknown
  /** What stands in a cell instead of its value, such as a link or a date. */
  cell?(props: {
    /** Key of the column. */
    column: string
    /** Record of the row. */
    record: DbfDataTableRecord
  }): unknown
  /** Notice in the place of deleted rows, with a button that takes them back. */
  deleted?(props: {
    /** Ids of the deleted rows. */
    ids: string[]
  }): unknown
  /** Pagination below the table. */
  pagination?(): unknown
}>()

/**
 * Id from which those of the parts come.
 */
const id = useId()

/**
 * Id of the form that decides what the table shows.
 */
const viewFormId = `${id}-view`

/**
 * Id of the number of records, to which people come after they have filtered without JavaScript.
 */
const countId = `${id}-count`

/**
 * Id of the actions.
 */
const actionsId = `${id}-actions`

/**
 * Element around everything that belongs to the table.
 */
const dataTable = useTemplateRef<HTMLElement>('dataTable')

/**
 * Whether further records stand on other pages.
 */
const hasPages = computed(() => pages > 1)

/**
 * Whether people can do something with the rows, and therefore choose them.
 */
const hasActions = computed(() => actions.length > 0)

/**
 * Where the actions stand now. When people have deleted all rows, nothing is left to choose.
 */
const actionPlace = computed(() => {
  if (!hasActions.value || records.length === 0) return 'nowhere'
  return actionsAtTop ? 'above' : 'below'
})

/**
 * Order of the rows.
 */
const { sortedRecords, spokenOrder, sortBy } = useTableSorting({
  order,
  getColumns: () => columns,
  getRecords: () => records,
  isSortedByApp: () => hasPages.value,
  getTable: () => dataTable.value!.querySelector('table')!,
})

/**
 * Rows of the table, among them those with notices about deleted ones.
 */
const { rows, noteAction, noteFilter } = useTableRows({
  getRecords: () => sortedRecords.value,
  getOrder: () => order.value,
  getPage: () => page,
  hasNotice: () => slots.deleted !== undefined,
  onReturn: focusReturnedRow,
})

/**
 * Whether people have chosen all rows. Setting it chooses all of them or none.
 */
const areAllChosen = useChoiceOfAll(chosenIds, () => records)

/**
 * What becomes of the choice when people filter.
 */
const { hasLostChoice, loseChoice } = useLostChoice(chosenIds, () => records)

/**
 * Whether there is a table. Without any record, a sentence takes its place.
 */
const hasTable = computed(() => rows.value.length > 0)

/**
 * How many records fit the filters.
 */
const foundCount = computed(() => found ?? records.length)

/**
 * Whether filters hide some records.
 */
const isFiltered = computed(() => total !== undefined && foundCount.value < total)

/**
 * Orders that people can choose in the dropdown.
 */
const orders = computed(() => listOrders(columns))

/**
 * What the actions have to know, wherever they stand.
 */
const rowActions = computed(() => ({
  id: actionsId,
  actions,
  toolbar,
  nouns,
  chosenCount: chosenIds.value.length,
  records,
  noneChosen,
}))

/**
 * Gives the focus to the first row that people have taken back, because it gets lost with the notice and its button.
 *
 * @param recordId - Id of the record in the row.
 */
async function focusReturnedRow(recordId: string): Promise<void> {
  await nextTick()
  const checkboxes = dataTable.value!.querySelectorAll<HTMLInputElement>('.data-table-choice input')
  const checkbox = [...checkboxes].find(({ value }) => value === recordId)
  if (document.activeElement?.contains(checkbox ?? null)) checkbox!.focus()
}

/**
 * Lets the app load the records that fit the filters.
 */
function filterRecords(): void {
  loseChoice()
  noteFilter()
  emit('filter')
}

/**
 * Lets the app do something with the chosen rows.
 *
 * @param name - Name of the action.
 */
function act(name: string): void {
  noteAction(chosenIds.value)
  emit('action', name)
}

/**
 * Leads past all rows to the actions.
 */
function goToActions(): void {
  focusFirstAction(document.getElementById(actionsId)!)
}

useKeptChoice(
  () => caption,
  chosenIds,
  () => records,
)
useTableEdges(dataTable)

warnWhen(
  () => readOrder(order.value, columns) === undefined,
  'The `order` of a data table names one of its columns and a direction, such as `stufe-absteigend`.',
)
warnWhen(
  () => hasActions.value && !noneChosen,
  'A data table with `actions` needs `noneChosen`, which says what is missing if nothing is chosen.',
)
warnWhen(
  () => records.length === 0 && !noneFound,
  'A data table without any record needs `noneFound`, which says why.',
)
warnWhen(
  () => hasPages.value && found === undefined,
  'A data table with several `pages` needs `found`, because it does not know the records on the others.',
)
</script>

<template>
  <div
    ref="dataTable"
    class="data-table"
    :class="{
      'data-table-with-stripes': stripes,
      'data-table-actions-at-top': hasActions && actionsAtTop,
    }"
  >
    <form :id="viewFormId" :action="`#${countId}`" @submit.prevent="filterRecords">
      <RecordFilters v-if="slots.filters"><slot name="filters" /></RecordFilters>
      <RecordCount
        :id="countId"
        :words="
          hasTable || !noneFound
            ? describeRecords({ found: foundCount, total, page, pages }, nouns)
            : noneFound
        "
        :has-lost-choice
        :all-to="isFiltered ? allTo : undefined"
        :all-label="nameAllRecords(total ?? foundCount, nouns)"
      />
      <RecordSorting v-if="hasTable && orders.length > 0" :orders :order="order" @sort="sortBy" />
    </form>
    <RowForm v-if="hasTable" :has-actions>
      <RowActions v-if="actionPlace === 'above'" v-bind="rowActions" @act="act" />
      <AllRowsChoice
        v-if="actionPlace !== 'nowhere'"
        v-model="areAllChosen"
        :label="nameChoiceOfAll(records.length, hasPages)"
        :is-partly-chosen="chosenIds.length > 0 && !areAllChosen"
      >
        <a v-if="actionPlace === 'below'" :href="`#${actionsId}`" @click.prevent="goToActions"
          >Zu den Aktionen</a
        >
      </AllRowsChoice>
      <RecordTable
        v-model:chosen-ids="chosenIds"
        :caption
        :columns
        :rows
        :order="order"
        :form-id="viewFormId"
        :has-choice="hasActions"
        @sort="sortBy"
      >
        <template #cell="cell"><slot name="cell" v-bind="cell" /></template>
        <template #deleted="deletion"><slot name="deleted" v-bind="deletion" /></template>
      </RecordTable>
      <RowActions v-if="actionPlace === 'below'" v-bind="rowActions" @act="act" />
      <a
        v-if="actionPlace === 'above'"
        class="data-table-to-actions"
        :href="`#${actionsId}`"
        @click.prevent="goToActions"
        >Zu den Aktionen</a
      >
    </RowForm>
    <slot v-if="hasTable" name="pagination" />
    <p class="visually-hidden" role="status">{{ spokenOrder }}</p>
  </div>
</template>
