/**
 * What the buttons in a toolbar or a ribbon have to know about it.
 *
 * @module
 */
import { inject, provide, type InjectionKey } from 'vue'

/**
 * Bar in which buttons stand.
 */
export interface ButtonBar {
  /** Tells what the buttons show: their words, symbols alone as far as people know them, or both. */
  labels: () => 'both' | 'words' | 'symbols'
  /** Whether the bar belongs to a ribbon, in which every group shows its name. */
  isInRibbon: boolean
}

/**
 * Key under which a bar is known to its buttons.
 */
const BAR: InjectionKey<ButtonBar | undefined> = Symbol('bar of buttons')

/**
 * Lets the buttons in the component that is being set up know their bar.
 *
 * @param bar - The bar.
 */
export function provideButtonBar(bar: ButtonBar): void {
  provide(BAR, bar)
}

/**
 * Finds the bar around the component that is being set up.
 *
 * @returns The bar, or `undefined` without one.
 */
export function findButtonBar(): ButtonBar | undefined {
  return inject(BAR, undefined)
}

/**
 * Ends the bar at the component that is being set up. What stands in a popover or a dialog looks and works as it does
 * everywhere, although its button belongs to a bar.
 */
export function endButtonBar(): void {
  provide(BAR, undefined)
}
