/**
 * What a ribbon shares with its toolbars.
 *
 * @module
 */
import { inject, provide, type InjectionKey, type Ref } from 'vue'

/**
 * What all toolbars of a ribbon have in common.
 */
export interface RibbonToolbars {
  /** Id of the open one. */
  openId: Readonly<Ref<string | undefined>>
  /** Tells how the buttons of all toolbars stand together. */
  look: () => 'separate' | 'in-blocks'
}

/**
 * Key of what the toolbars have in common.
 */
const RIBBON_TOOLBARS: InjectionKey<RibbonToolbars> = Symbol('toolbars of a ribbon')

/**
 * Shares with the toolbars inside the ribbon that is being set up what they have in common.
 *
 * @param toolbars - What they have in common.
 */
export function shareRibbonToolbars(toolbars: RibbonToolbars): void {
  provide(RIBBON_TOOLBARS, toolbars)
}

/**
 * Finds what the toolbar that is being set up has in common with the others.
 *
 * @returns What they have in common.
 * @throws If the toolbar stands on its own, because then nothing opens it.
 */
export function useRibbonToolbars(): RibbonToolbars {
  const toolbars = inject(RIBBON_TOOLBARS, undefined)
  if (toolbars) return toolbars
  throw new Error('A `DbfRibbonTab` stands in a `DbfRibbon`, which shows its name.')
}
