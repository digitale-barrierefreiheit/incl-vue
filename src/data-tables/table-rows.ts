/**
 * Rows of a data table while people delete records and take them back.
 *
 * @module
 */
import { computed, shallowRef, watch, type ComputedRef } from 'vue'
import type { DbfDataTableRecord } from './contents.ts'
import {
  followRows,
  listTableRows,
  raiseDeletions,
  type Deletion,
  type TableRow,
} from './deleted-rows.ts'

/**
 * What decides which rows a table has.
 */
interface RowSource {
  /** Returns the records in the order of the table. */
  getRecords: () => DbfDataTableRecord[]
  /** Returns the order as in the address. */
  getOrder: () => string
  /** Returns the number of the page. */
  getPage: () => number
  /** Tells whether the app has a notice for deleted records. */
  hasNotice: () => boolean
  /** Hears of the first record that people have taken back, before its row stands there again. */
  onReturn: (id: string) => void
}

/**
 * Rows of a table.
 */
interface TableRows {
  /** The rows in their order. */
  rows: ComputedRef<TableRow[]>
  /** Notes with which records people do something. Those that then disappear are deleted. */
  noteAction: (ids: string[]) => void
  /** Notes that people have filtered. The next records are another list then, without any notice. */
  noteFilter: () => void
}

/**
 * Follows the rows of the table that is being set up.
 *
 * @param source - What decides which rows the table has.
 * @returns The rows, and what the table tells about people.
 */
export function useTableRows(source: RowSource): TableRows {
  const { getRecords, getOrder, getPage, hasNotice, onReturn } = source
  const deletions = shallowRef<Deletion[]>([])
  const rows = computed(() => listTableRows(getRecords(), deletions.value))
  let latest = { rows: rows.value, order: getOrder(), page: getPage() }
  let usedIds: string[] = []
  let isFiltered = false

  /**
   * Finds the first record whose notice goes away, because it is back.
   *
   * @param records - Records of the table now.
   * @returns The record, or `undefined` if none has come back.
   */
  function findReturned(records: DbfDataTableRecord[]): DbfDataTableRecord | undefined {
    const deletedIds = latest.rows.flatMap(({ deletion }) => deletion?.ids ?? [])
    return records.find(({ id }) => deletedIds.includes(id))
  }

  /**
   * Finds out which notices the table needs with its new records. After people have sorted, all of them stand above the
   * rows, and on another page there are none.
   *
   * @param records - Records of the table now.
   */
  function follow(records: DbfDataTableRecord[]): void {
    const [order, page] = [getOrder(), getPage()]
    const isSorted = order !== latest.order
    const isOtherList = isFiltered || (page !== latest.page && !isSorted)
    const returned = isOtherList ? undefined : findReturned(records)
    const followed = isOtherList ? [] : followRows(latest.rows, records, hasNotice() ? usedIds : [])
    deletions.value = isSorted ? raiseDeletions(followed) : followed
    usedIds = isOtherList ? [] : usedIds.filter((id) => records.some((record) => record.id === id))
    isFiltered = false
    latest = { rows: rows.value, order, page }
    if (returned) onReturn(returned.id)
  }

  watch(getRecords, follow)

  return {
    rows,
    noteAction: (ids) => {
      usedIds = ids
    },
    noteFilter: () => {
      isFiltered = true
    },
  }
}
