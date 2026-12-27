/**
 * Rows of a data table that people have chosen, to do something with all of them at once.
 *
 * @module
 */
import { computed, watch, type Ref, type WritableComputedRef } from 'vue'
import type { DbfDataTableRecord } from './contents.ts'

/**
 * Name under which the form sends the ids of the chosen rows.
 */
export const CHOICE_NAME = 'auswahl'

/**
 * Lets people choose all rows of the table that is being set up at once, and follows its records: rows that leave the
 * table are not chosen any more. Otherwise an action would hit records that nobody sees.
 *
 * @param chosenIds - Ids of the chosen rows.
 * @param getRecords - Returns the records that the table shows.
 * @returns Whether all rows are chosen. Setting it chooses all of them or none.
 */
export function useChoiceOfAll(
  chosenIds: Ref<string[]>,
  getRecords: () => DbfDataTableRecord[],
): WritableComputedRef<boolean> {
  const shownIds = computed(() => getRecords().map(({ id }) => id))

  watch(shownIds, () => {
    const stayingIds = chosenIds.value.filter((id) => shownIds.value.includes(id))
    if (stayingIds.length < chosenIds.value.length) chosenIds.value = stayingIds
  })

  return computed({
    get: () => chosenIds.value.length > 0 && chosenIds.value.length === shownIds.value.length,
    set: (areChosen) => {
      chosenIds.value = areChosen ? shownIds.value : []
    },
  })
}
