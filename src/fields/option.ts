/**
 * Options of a dropdown.
 *
 * @module
 */

/**
 * Option that people can choose in a dropdown.
 */
export interface DbfOption {
  /** Value of the option in the model of the dropdown. */
  value: string
  /** Words of the option in the list. */
  label: string
  /** Whether the option is not available at the moment. */
  disabled?: boolean
}
