/**
 * Documents of the test app, more than a data table shows on one page. The app sorts them itself.
 *
 * @module
 */
import type { DbfDataTableColumn, DbfDataTableRecord } from '@digitale-barrierefreiheit/vue'

/**
 * How many documents stand on one page.
 */
export const DOCUMENTS_ON_PAGE = 20

/**
 * Columns of the table.
 */
export const COLUMNS: DbfDataTableColumn[] = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'datum', label: 'Datum', sortable: true },
  { key: 'groesse', label: 'Größe in kB', sortable: true, numeric: true },
]

/**
 * Kinds of documents that come one after the other.
 */
const KINDS = ['Protokoll', 'Rechnung', 'Einladung', 'Bericht', 'Antrag']

/**
 * All documents, one for each week.
 */
export const DOCUMENTS: DbfDataTableRecord[] = Array.from({ length: 48 }, (_none, week) => {
  const datum = new Date(Date.UTC(2026, 0, 5 + week * 7)).toISOString().slice(0, 10)
  return {
    id: String(week + 1),
    name: `${KINDS[week % KINDS.length]} ${week + 1}`,
    datum,
    groesse: 40 + ((week * 37) % 60) * 10,
  }
})

/**
 * Lists documents in an order, as a server would do.
 *
 * @param documents - The documents.
 * @param order - Order as in the address, such as `name-aufsteigend`.
 * @returns The sorted documents.
 */
export function sortDocuments(
  documents: DbfDataTableRecord[],
  order: string,
): DbfDataTableRecord[] {
  const [key, direction] = order.split('-') as [string, string]
  const sign = direction === 'absteigend' ? -1 : 1
  return documents.toSorted(
    (one, other) =>
      sign * String(one[key]).localeCompare(String(other[key]), 'de', { numeric: true }),
  )
}
