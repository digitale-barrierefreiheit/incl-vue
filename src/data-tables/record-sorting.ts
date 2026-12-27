/**
 * Sorts the records of a data table by the values that the app has given them, whatever the cells show.
 *
 * @module
 */
import type { DbfDataTableRecord } from './contents.ts'
import type { SortOrder } from './sort-order.ts'

/**
 * Value of a record in a column.
 */
type RecordValue = DbfDataTableRecord[string]

/**
 * German alphabet, in which numbers inside of words count with their value: 2.4.3 stands before 2.4.11.
 */
const GERMAN_ORDER = new Intl.Collator('de', { numeric: true })

/**
 * Tells whether a record says nothing in a column.
 *
 * @param value - Value of the record.
 * @returns Whether it has none.
 */
export function isMissing(value: RecordValue): value is undefined | '' {
  return value === undefined || value === ''
}

/**
 * Compares two values that both exist.
 *
 * @param first - One value.
 * @param second - The other value.
 * @returns A number below zero if the first one stands before the second one, above zero if it stands behind it.
 */
function compareValues(first: string | number, second: string | number): number {
  return typeof first === 'number' && typeof second === 'number'
    ? first - second
    : GERMAN_ORDER.compare(String(first), String(second))
}

/**
 * Sorts records. Those without a value stand at the end in both directions, and those with the same value stay
 * in the order of the app.
 *
 * @param records - Records as the app gives them.
 * @param order - Order in which they shall stand.
 * @returns The records in this order.
 */
export function sortRecords(
  records: DbfDataTableRecord[],
  { column, isDescending }: SortOrder,
): DbfDataTableRecord[] {
  const sign = isDescending ? -1 : 1
  return records.toSorted(({ [column.key]: first }, { [column.key]: second }) =>
    isMissing(first) || isMissing(second)
      ? Number(isMissing(first)) - Number(isMissing(second))
      : sign * compareValues(first, second),
  )
}
