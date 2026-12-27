/**
 * Success criteria of WCAG 2.2 from the samples of the manual, which the tests of data tables list.
 *
 * @module
 */
import type { DbfDataTableColumn, DbfDataTableRecord } from '../contents.ts'

/**
 * Columns of the table.
 */
export const COLUMNS: DbfDataTableColumn[] = [
  { key: 'kriterium', label: 'Kriterium', sortable: true },
  { key: 'stufe', label: 'Stufe', sortable: true },
  { key: 'prinzip', label: 'Prinzip', sortable: true },
]

/**
 * Creates the record of a criterion.
 *
 * @param id - Number of the criterion.
 * @param title - Name of the criterion without its number.
 * @param stufe - Level of the criterion.
 * @param prinzip - Principle to which it belongs.
 * @returns The record.
 */
function createCriterion(
  id: string,
  title: string,
  stufe: string,
  prinzip: string,
): DbfDataTableRecord {
  return { id, kriterium: `${id} ${title}`, stufe, prinzip }
}

/**
 * Criteria whose names contain the word „Fokus“, in the order of the first picture: by their level.
 */
export const CRITERIA: DbfDataTableRecord[] = [
  createCriterion('2.4.3', 'Fokus-Reihenfolge', 'A', 'Bedienbar'),
  createCriterion('3.2.1', 'Bei Fokus', 'A', 'Verständlich'),
  createCriterion(
    '1.4.13',
    'Inhalt bei Überfahren mit dem Zeiger oder Tastaturfokus',
    'AA',
    'Wahrnehmbar',
  ),
  createCriterion('2.4.7', 'Fokus sichtbar', 'AA', 'Bedienbar'),
  createCriterion('2.4.11', 'Fokus nicht verdeckt (Minimum)', 'AA', 'Bedienbar'),
  createCriterion('2.4.12', 'Fokus nicht verdeckt (erweitert)', 'AAA', 'Bedienbar'),
  createCriterion('2.4.13', 'Fokus-Aussehen', 'AAA', 'Bedienbar'),
]

/**
 * What the criteria are called.
 */
export const NOUNS = { one: 'Kriterium', many: 'Kriterien' }
