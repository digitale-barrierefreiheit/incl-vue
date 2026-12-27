/**
 * Order of the rows of a data table. If there are several pages, only the app can sort, because the rows of the others
 * are not here.
 *
 * @module
 */
import { computed, nextTick, watch, type ComputedRef, type Ref } from 'vue'
import { bringIntoView } from '../shared/bring-into-view.ts'
import { useSpokenLine } from '../shared/spoken-line.ts'
import type { DbfDataTableColumn, DbfDataTableRecord } from './contents.ts'
import { sortRecords } from './record-sorting.ts'
import { describeOrder, readOrder } from './sort-order.ts'

/**
 * Table that people sort.
 */
interface SortedTable {
  /** Order of the rows, as in the address. */
  order: Ref<string>
  /** Returns the columns. */
  getColumns: () => DbfDataTableColumn[]
  /** Returns the records of the app. */
  getRecords: () => DbfDataTableRecord[]
  /** Tells whether the app sorts, because there are several pages. */
  isSortedByApp: () => boolean
  /** Returns the element of the table. */
  getTable: () => HTMLTableElement
}

/**
 * What the table does with its order.
 */
interface TableSorting {
  /** Records in their order. */
  sortedRecords: ComputedRef<DbfDataTableRecord[]>
  /** What screen readers read out after people have sorted. */
  spokenOrder: Readonly<Ref<string>>
  /** Puts the rows into an order. */
  sortBy: (order: string) => void
}

/**
 * Shows the beginning of a table, where the new order begins, unless it is in view already. If the heads stand before
 * the first row, it is not.
 *
 * @param table - Element of the table.
 */
function showBeginning(table: HTMLTableElement): void {
  const [top, head, rows] = [table, table.tHead!, table.tBodies[0]!].map((part) =>
    part.getBoundingClientRect(),
  )
  if (top!.top < 0 || rows!.top < head!.bottom - 1) bringIntoView(table, 'start')
}

/**
 * Sorts the table that is being set up, already on the server.
 *
 * @param table - The table.
 * @returns What it does with its order.
 */
export function useTableSorting(table: SortedTable): TableSorting {
  const { order, getColumns, getRecords, isSortedByApp, getTable } = table
  const { words, say } = useSpokenLine()
  let awaitedOrder: string | undefined

  /** Records in their order. */
  const sortedRecords = computed(() => {
    const sortOrder = isSortedByApp() ? undefined : readOrder(order.value, getColumns())
    return sortOrder ? sortRecords(getRecords(), sortOrder) : getRecords()
  })

  /**
   * Tells people in which order the rows stand now.
   */
  async function showOrder(): Promise<void> {
    awaitedOrder = undefined
    say(`Sortiert nach ${describeOrder(readOrder(order.value, getColumns())!)}`)
    await nextTick()
    showBeginning(getTable())
  }

  /**
   * Puts the rows into an order. This may take a while, for example until an app has it in its address or has loaded
   * other records.
   *
   * @param newOrder - The order.
   */
  function sortBy(newOrder: string): void {
    awaitedOrder = newOrder
    if (newOrder === order.value) void showOrder()
    else order.value = newOrder
  }

  watch(sortedRecords, () => order.value === awaitedOrder && showOrder())

  return { sortedRecords, spokenOrder: words, sortBy }
}
