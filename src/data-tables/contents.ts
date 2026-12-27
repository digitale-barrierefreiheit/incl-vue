/**
 * Contents of a data table, as an app gives them to it.
 *
 * @module
 */

/**
 * Column of a data table.
 */
export interface DbfDataTableColumn {
  /** Name of the column in the records and in the address of the page, such as `stufe`. */
  key: string
  /** Name that people read above the column. */
  label: string
  /** Whether people can sort by the column. */
  sortable?: boolean
  /** Whether the column holds numbers, which stand one below the other. */
  numeric?: boolean
}

/**
 * Record of a data table, with a value for every column. The value of the first column is its name.
 */
export interface DbfDataTableRecord {
  /** What tells the record from all others, also after people have sorted or filtered. */
  id: string
  /** Value in a column, by which the table sorts. Without one, the cell says so. */
  [column: string]: string | number | undefined
}

/**
 * Something that people can do with all chosen rows at once.
 */
export interface DbfDataTableAction {
  /** Name by which the app knows the action. */
  name: string
  /** Words on the button. */
  label: string
  /** Name of a symbol before the words, such as `print`. */
  icon?: string
  /** Whether a new group of buttons begins with this one in a toolbar. */
  startsGroup?: boolean
}
