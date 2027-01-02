/**
 * Symbols before the names of the areas. Only the column of an app shows them: in the row of a small app the names need the
 * room.
 *
 * @module
 */
import { inject, provide, type InjectionKey } from 'vue'

/**
 * Key under which the areas learn whether they show their symbols.
 */
const SHOWS_SYMBOLS: InjectionKey<boolean> = Symbol('areas with symbols')

/**
 * Lets the areas in the component that is being set up show only their names.
 */
export function hideAreaSymbols(): void {
  provide(SHOWS_SYMBOLS, false)
}

/**
 * Tells whether the area that is being set up shows its symbol.
 *
 * @returns Whether it does.
 */
export function useAreaSymbols(): boolean {
  return inject(SHOWS_SYMBOLS, true)
}
