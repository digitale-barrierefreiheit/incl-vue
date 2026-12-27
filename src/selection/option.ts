/**
 * Options of a selection list.
 *
 * @module
 */

/**
 * Option that people can choose from a selection list.
 */
export interface DbfSelectionOption {
  /** Value of the option in the model of the list. */
  value: string
  /** Name that people read. */
  label: string
  /** Further names by which the search finds the option. */
  synonyms?: string[]
}
