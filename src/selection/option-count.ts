/**
 * Line above the options of a selection list that says how many there are.
 *
 * @module
 */
import { computed, type ComputedRef } from 'vue'
import { countNouns, type DbfNouns } from '../shared/nouns.ts'
import { countChosenOptions, countFoundOptions } from './list-words.ts'
import type { DbfSelectionOption } from './option.ts'

/**
 * List about which the line speaks.
 */
interface CountedList {
  /** What the options are called. */
  nouns: DbfNouns
  /** Whether people can give only one answer, which nobody has to count. */
  isSingle: boolean
  /** Whether people search. Then only options that fit stand below the line, so it counts only these. */
  isSearching: boolean
  /** All options. */
  options: DbfSelectionOption[]
  /** Chosen options. */
  chosenOptions: DbfSelectionOption[]
  /** Options that fit the search. */
  foundOptions: DbfSelectionOption[]
  /** Options that show although they do not fit. */
  stayingOptions: DbfSelectionOption[]
}

/**
 * What the line says.
 */
interface OptionCount {
  /** Words of the line. */
  count: ComputedRef<string>
  /**
   * The longest that can stand there until people search for something else. The line always keeps the room for
   * that: otherwise the options would move with a choice, and a second click would hit another one.
   */
  longestCount: ComputedRef<string>
}

/**
 * Says how many options a list has or a search has found.
 *
 * @param list - The list.
 * @returns Words of the line.
 */
function describeCount(list: CountedList): string {
  const { nouns, isSingle, options, chosenOptions, foundOptions, stayingOptions } = list
  if (list.isSearching) {
    const otherAnswer = stayingOptions.find((option) => chosenOptions.includes(option))
    return countFoundOptions(foundOptions.length, nouns, otherAnswer?.label)
  }
  if (isSingle) return countNouns(options.length, nouns)
  return countChosenOptions(options.length, chosenOptions.length, nouns)
}

/**
 * Counts the options of the list that is being set up. The line is longest with nothing chosen, or while
 * people search with the answer that they had before.
 *
 * @param getList - Returns the list as it is now.
 * @returns What the line says.
 */
export function useOptionCount(getList: () => CountedList): OptionCount {
  return {
    count: computed(() => describeCount(getList())),
    longestCount: computed(() => {
      const list = getList()
      const chosenOptions = list.isSearching ? list.stayingOptions : []
      return describeCount({ ...list, chosenOptions })
    }),
  }
}
