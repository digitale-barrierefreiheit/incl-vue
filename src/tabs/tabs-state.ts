/**
 * How Tabs show at the moment.
 *
 * @module
 */
import type { ComputedRef, Ref } from 'vue'

/**
 * State on which names and sections depend.
 */
export interface TabsState {
  /** Id of the section that people or the app have chosen. */
  selected: Ref<string | undefined>
  /** Id of the open section: the chosen one, or the first one if there is none. */
  openId: ComputedRef<string | undefined>
  /** Whether the names stand beside each other as tabs, and not as links above all sections. */
  areTabs: Ref<boolean>
  /** Id of the section that holds the focus itself while the names are links. */
  groupId: Ref<string | undefined>
}
