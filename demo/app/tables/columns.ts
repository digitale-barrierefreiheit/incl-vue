/**
 * Columns of a table that people only read.
 *
 * @module
 */

/**
 * Column of a table.
 */
export interface Column {
  /** Name by which the page knows the column. */
  key: string
  /** Name that people read above it. */
  label: string
  /** Class of its cells: `numeric` for numbers that people compare, `identifier` for numbers that are names. */
  look?: 'numeric' | 'identifier'
}
