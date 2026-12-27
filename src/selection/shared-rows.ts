/**
 * What a selection list shares with the rows of its options, wherever they stand in it.
 *
 * @module
 */
import { inject, provide, type InjectionKey, type Ref } from 'vue'

/**
 * State and names that belong to all rows together.
 */
export interface SharedRows {
  /** Values of the chosen options, or the one value if people can give only one answer. */
  answer: Ref<string[] | string>
  /** Whether people can give only one answer, with radio buttons. */
  isSingle: Readonly<Ref<boolean>>
  /** Name under which a form sends the answer. */
  name: Readonly<Ref<string>>
  /** Values of the options that show. A search hides the others. */
  shownValues: Readonly<Ref<ReadonlySet<string>>>
  /**
   * Connects the input of an option with the list.
   *
   * @param value - Value of the option.
   * @returns Attributes for the input.
   */
  connectInput(value: string): Record<string, unknown>
}

/**
 * Key of what belongs to all rows together.
 */
const SHARED_ROWS: InjectionKey<SharedRows> = Symbol('shared rows')

/**
 * Shares the state of the list that is being set up with its rows.
 *
 * @param rows - What belongs to all rows together.
 */
export function shareRows(rows: SharedRows): void {
  provide(SHARED_ROWS, rows)
}

/**
 * Finds what the rows that are being set up have in common with all others of their list.
 *
 * @returns What belongs to all rows together.
 */
export function useSharedRows(): SharedRows {
  return inject(SHARED_ROWS)!
}
