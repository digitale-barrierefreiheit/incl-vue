/**
 * Order of the rows of a data table, written as in the address of its page, such as `stufe-absteigend`.
 *
 * @module
 */
import type { DbfOption } from '../fields/option.ts'
import type { DbfDataTableColumn } from './contents.ts'

/**
 * Order in which rows stand.
 */
export interface SortOrder {
  /** Column whose values decide. */
  column: DbfDataTableColumn
  /** Whether the greatest value stands first. */
  isDescending: boolean
}

/**
 * Name under which the address holds the order.
 */
export const ORDER_NAME = 'sortierung'

/**
 * Directions of an order as people read them, also in the address.
 */
const [ASCENDING, DESCENDING] = ['aufsteigend', 'absteigend']

/**
 * Names the direction of an order.
 *
 * @param isDescending - Whether the greatest value stands first.
 * @returns The word for it.
 */
function nameDirection(isDescending: boolean): string {
  return isDescending ? DESCENDING : ASCENDING
}

/**
 * Writes an order.
 *
 * @param key - Key of the column.
 * @param isDescending - Whether the greatest value stands first.
 * @returns The order as in the address.
 */
function writeOrder(key: string, isDescending: boolean): string {
  return `${key}-${nameDirection(isDescending)}`
}

/**
 * Lists both orders of a column.
 *
 * @param column - Column of the table.
 * @returns The ascending one and the descending one.
 */
function listDirections(column: DbfDataTableColumn): SortOrder[] {
  return [false, true].map((isDescending) => ({ column, isDescending }))
}

/**
 * Reads an order. An address can hold any nonsense.
 *
 * @param order - Order as in the address.
 * @param columns - Columns of the table.
 * @returns The order, or `undefined` if the table has none like this.
 */
export function readOrder(order: string, columns: DbfDataTableColumn[]): SortOrder | undefined {
  return columns
    .flatMap(listDirections)
    .find(({ column, isDescending }) => writeOrder(column.key, isDescending) === order)
}

/**
 * Finds the order to which a press on the name of a column leads: ascending at first, and with every further
 * press the other way round.
 *
 * @param key - Key of the column.
 * @param order - Order in which the rows stand now.
 * @returns The order as in the address.
 */
export function nextOrder(key: string, order: string): string {
  return writeOrder(key, order === writeOrder(key, false))
}

/**
 * Describes an order in words.
 *
 * @param order - The order.
 * @returns Words such as „Stufe, absteigend“.
 */
export function describeOrder({ column, isDescending }: SortOrder): string {
  return `${column.label}, ${nameDirection(isDescending)}`
}

/**
 * Lists all orders that people can choose.
 *
 * @param columns - Columns of the table.
 * @returns Options of a dropdown.
 */
export function listOrders(columns: DbfDataTableColumn[]): DbfOption[] {
  return columns
    .filter(({ sortable }) => sortable)
    .flatMap(listDirections)
    .map((order) => ({
      value: writeOrder(order.column.key, order.isDescending),
      label: describeOrder(order),
    }))
}
