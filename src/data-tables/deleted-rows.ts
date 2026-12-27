/**
 * Rows that people have deleted. A notice, with which they can take them back, stands in the place of the first one.
 * The rows below it do not move up under the pointer, and a further deletion gets a notice of its own.
 *
 * @module
 */
import type { DbfDataTableRecord } from './contents.ts'

/**
 * Records that people have deleted at once.
 */
export interface Deletion {
  /** Ids of the records. */
  ids: string[]
  /** Id of the record right above the notice, or none if it stands above all of them. */
  above?: string
}

/**
 * Row of the table: a record, or a notice about deleted ones.
 */
export type TableRow =
  | {
      /** Record that the row shows. */
      record: DbfDataTableRecord
      /** Never there beside a record. */
      deletion?: undefined
    }
  | {
      /** Never there beside a deletion. */
      record?: undefined
      /** Deletion about which the notice in the row tells. */
      deletion: Deletion
    }

/**
 * Lists the rows of a table as they stand one below the other.
 *
 * @param records - Records in their order.
 * @param deletions - What people have deleted, in the order in which the notices stand.
 * @returns The rows.
 */
export function listTableRows(records: DbfDataTableRecord[], deletions: Deletion[]): TableRow[] {
  /**
   * Lists the notices that stand right below a record.
   *
   * @param id - Id of the record, or none for the notices above all records.
   * @returns Their rows.
   */
  function listNoticesBelow(id?: string): TableRow[] {
    return deletions.filter(({ above }) => above === id).map((deletion) => ({ deletion }))
  }

  return [
    ...listNoticesBelow(),
    ...records.flatMap((record) => [{ record }, ...listNoticesBelow(record.id)]),
  ]
}

/**
 * Finds out which notices the table needs after its records have changed: a new one for records that people have
 * deleted, and none any more for those that are back.
 *
 * @param rows - Rows of the table before the change.
 * @param records - Records that the table has now.
 * @param deletedIds - Ids of the records that people wanted to delete. Those that are still there do not count.
 * @returns What people have deleted, in the order in which the notices stand.
 */
export function followRows(
  rows: TableRow[],
  records: DbfDataTableRecord[],
  deletedIds: string[],
): Deletion[] {
  const presentIds = new Set(records.map(({ id }) => id))
  const goneIds = deletedIds.filter((id) => !presentIds.has(id))
  const firstGone = rows.find(({ record }) => record && goneIds.includes(record.id))
  const deletions: Deletion[] = []
  let above: string | undefined
  for (const row of rows) {
    if (row === firstGone) deletions.push({ ids: goneIds, above })
    if (row.record && presentIds.has(row.record.id)) above = row.record.id
    if (row.deletion && !row.deletion.ids.some((id) => presentIds.has(id))) {
      deletions.push({ ...row.deletion, above })
    }
  }
  return deletions
}

/**
 * Lets all notices stand above the records, because these have another order now.
 *
 * @param deletions - What people have deleted.
 * @returns The same deletions in their new place.
 */
export function raiseDeletions(deletions: Deletion[]): Deletion[] {
  return deletions.map(({ ids }) => ({ ids }))
}
