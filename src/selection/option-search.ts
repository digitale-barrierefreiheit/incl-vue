/**
 * What a search leaves of the options of a selection list.
 *
 * @module
 */
import { computed, shallowRef, type ComputedRef, type Ref } from 'vue'
import { useKeptValues } from './kept-values.ts'
import type { DbfSelectionOption } from './option.ts'
import { fitsWords } from './search-words.ts'

/**
 * Search in the options of a list.
 */
interface OptionSearch {
  /** Words that people search for, empty as long as they do not. */
  words: Ref<string>
  /** Whether people search. */
  isSearching: ComputedRef<boolean>
  /** Options that fit the words. Without a search, all of them do. */
  foundOptions: ComputedRef<DbfSelectionOption[]>
  /** Options that stay in the list although they do not fit. */
  stayingOptions: ComputedRef<DbfSelectionOption[]>
  /** Options that show, because they fit or stay. */
  shownOptions: ComputedRef<DbfSelectionOption[]>
}

/**
 * Searches in the options of the list that is being set up.
 *
 * @param getOptions - Returns all options of the list.
 * @param getStayingValues - Returns the values of the options that shall stay in the list. An option that
 *   was among them stays as well until people write something else, so that no row moves away.
 * @returns The search and its result.
 */
export function useOptionSearch(
  getOptions: () => DbfSelectionOption[],
  getStayingValues: () => string[],
): OptionSearch {
  const words = shallowRef('')
  const keptValues = useKeptValues(getStayingValues, () => words.value)
  const foundOptions = computed(() =>
    getOptions().filter((option) => fitsWords(option, words.value)),
  )
  const shownOptions = computed(() => {
    const found = new Set(foundOptions.value)
    return getOptions().filter(
      (option) => found.has(option) || keptValues.value.includes(option.value),
    )
  })
  return {
    words,
    isSearching: computed(() => words.value !== ''),
    foundOptions,
    stayingOptions: computed(() => {
      const found = new Set(foundOptions.value)
      return shownOptions.value.filter((option) => !found.has(option))
    }),
    shownOptions,
  }
}
