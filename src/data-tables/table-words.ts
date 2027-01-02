/**
 * Words of a data table, which it builds from the nouns of its records.
 *
 * @module
 */
import { countNouns, countWhole, type DbfNouns } from '../shared/nouns.ts'

/**
 * What a table shows of all records that there are.
 */
interface ShownRecords {
  /** How many records fit the filters. */
  found: number
  /** How many records there are, if the app knows. */
  total?: number
  /** Number of the page that shows, if there are several. */
  page?: number
  /** How many pages there are. */
  pages?: number
}

/**
 * Words in the place of a value that a record does not have.
 */
export const NO_VALUE = 'keine Angabe'

/**
 * Says what the table shows. It is its visible title.
 *
 * @param records - What it shows of all records.
 * @param nouns - What the records are called.
 * @returns Words such as „7 von 86 Kriterien“.
 */
export function describeRecords(
  { found, total = found, page = 1, pages = 1 }: ShownRecords,
  nouns: DbfNouns,
): string {
  const filtered = found < total ? `${found} ${countWhole(total, nouns)}` : undefined
  const place = pages > 1 ? `, Seite ${page} von ${pages}` : ''
  return (filtered ?? countNouns(found, nouns)) + place
}

/**
 * Names the link that shows all records again.
 *
 * @param total - How many there are.
 * @param nouns - What the records are called.
 * @returns Words of the link.
 */
export function nameAllRecords(total: number, nouns: DbfNouns): string {
  return `Alle ${countNouns(total, nouns)} zeigen`
}

/**
 * Names the checkbox that chooses all rows.
 *
 * @param count - How many rows the table shows.
 * @param hasPages - Whether further records stand on other pages, which it does not choose.
 * @returns Words of the checkbox.
 */
export function nameChoiceOfAll(count: number, hasPages: boolean): string {
  return `Alle ${count} ${hasPages ? 'auf dieser Seite ' : ''}auswählen`
}

/**
 * Says how many rows are chosen.
 *
 * @param count - How many.
 * @param nouns - What the records are called.
 * @returns Words such as „2 Kriterien ausgewählt“.
 */
export function describeChoice(count: number, nouns: DbfNouns): string {
  return count === 0 ? 'Nichts ausgewählt' : `${countNouns(count, nouns)} ausgewählt`
}

/**
 * Names the toolbar with the actions for screen readers.
 *
 * @param nouns - What the records are called.
 * @returns The name.
 */
export function nameActions({ many }: DbfNouns): string {
  return `Aktionen für ausgewählte ${many}`
}
