/**
 * Memory of the browser history for the chosen rows of a data table: after „Neu laden“ and „Zurück“ the same rows are
 * chosen. The browser itself would only know the places of the check marks, where other rows may stand by now.
 *
 * @module
 */
import { onMounted, watch, type Ref } from 'vue'
import { usePageAddress } from '../shared/page-address.ts'
import type { DbfDataTableRecord } from './contents.ts'

/**
 * Property of an entry of the history that holds the ids of the chosen rows for every table on its page.
 */
const KEPT_CHOICES = 'dbfChosenRows'

/**
 * Reads what the current entry of the history knows.
 *
 * @returns The ids of the chosen rows by the names of the tables.
 */
function readKeptChoices(): Record<string, string[]> {
  return window.history.state?.[KEPT_CHOICES] ?? {}
}

/**
 * Keeps the choice of the table that is being set up as long as the entry of its page is in the history.
 *
 * @param getName - Returns a name of the table that no other one on the page has.
 * @param chosenIds - Ids of the chosen rows.
 * @param getRecords - Returns the records that the table shows. Only these can be chosen again.
 */
export function useKeptChoice(
  getName: () => string,
  chosenIds: Ref<string[]>,
  getRecords: () => DbfDataTableRecord[],
): void {
  const address = usePageAddress()
  let keptIds: string[] | undefined

  /**
   * Chooses the kept rows again, once the table has records.
   *
   * @param records - Records that the table shows. An app may load them only in the browser.
   */
  function restore(records: DbfDataTableRecord[]): void {
    if (!keptIds || records.length === 0) return
    const shownIds = records.map(({ id }) => id)
    chosenIds.value = keptIds.filter((id) => shownIds.includes(id))
    keptIds = undefined
  }

  /**
   * Notes the choice, also in the new entry that a link inside of the page creates.
   */
  function keep(): void {
    const choices = { ...readKeptChoices(), [getName()]: [...chosenIds.value] }
    window.history.replaceState({ ...window.history.state, [KEPT_CHOICES]: choices }, '')
  }

  onMounted(() => {
    keptIds = readKeptChoices()[getName()]
    watch(getRecords, restore, { immediate: true })
    watch([chosenIds, address], keep, { flush: 'post' })
  })
}
