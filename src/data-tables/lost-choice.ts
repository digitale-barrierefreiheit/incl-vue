/**
 * Choice that people lose when they filter a data table: an action would hit records otherwise that nobody sees any more.
 *
 * @module
 */
import { shallowReadonly, shallowRef, watch, type Ref } from 'vue'
import type { DbfDataTableRecord } from './contents.ts'

/**
 * Choice that people may lose.
 */
interface LostChoice {
  /** Whether nothing is chosen any more in the records that fit the filters, and people should hear that. */
  hasLostChoice: Readonly<Ref<boolean>>
  /** Undoes the choice. */
  loseChoice: () => void
}

/**
 * Notes when filtering undoes the choice of the table that is being set up, until people choose something again.
 *
 * @param chosenIds - Ids of the chosen rows.
 * @param getRecords - Returns the records that the table shows.
 * @returns What has become of the choice.
 */
export function useLostChoice(
  chosenIds: Ref<string[]>,
  getRecords: () => DbfDataTableRecord[],
): LostChoice {
  const hasLostChoice = shallowRef(false)
  let isJustLost = false

  /**
   * Undoes the choice. People hear of it together with the number of the records that fit, as soon as the app has them.
   */
  function loseChoice(): void {
    isJustLost = chosenIds.value.length > 0
    if (isJustLost) chosenIds.value = []
  }

  watch(getRecords, () => {
    hasLostChoice.value = isJustLost
    isJustLost = false
  })
  watch(chosenIds, (ids) => {
    if (ids.length === 0) return
    hasLostChoice.value = false
    isJustLost = false
  })

  return { hasLostChoice: shallowReadonly(hasLostChoice), loseChoice }
}
