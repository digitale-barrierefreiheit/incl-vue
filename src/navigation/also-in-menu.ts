/**
 * Entries above the menu of a header that stand in the menu, too. CSS leaves them out above it where there is little room.
 *
 * @module
 */
import { inject, provide, type InjectionKey } from 'vue'

/**
 * Class of everything above the menu that stands in it, too.
 */
export const ALSO_IN_MENU = 'header-also-in-menu'

/**
 * Attributes of an entry.
 */
interface EntryAttributes {
  /** Class with which CSS finds the entry. */
  class?: string
}

/**
 * Key under which the entries learn their attributes.
 */
const ENTRY_ATTRIBUTES: InjectionKey<EntryAttributes> = Symbol(
  'attributes of entries that stand in the menu, too',
)

/**
 * Tells the entries in the component that is being set up that they stand in the menu, too.
 */
export function repeatInMenu(): void {
  provide(ENTRY_ATTRIBUTES, { class: ALSO_IN_MENU })
}

/**
 * Finds out whether the entry that is being set up stands in the menu, too.
 *
 * @returns The attributes that the entry needs then, otherwise none.
 */
export function useEntryAttributes(): EntryAttributes {
  return inject(ENTRY_ATTRIBUTES, {})
}
