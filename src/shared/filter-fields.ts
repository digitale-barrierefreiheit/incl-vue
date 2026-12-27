/**
 * Fields of a filter. Nobody has to fill them in, and every one of them would say so if they were marked like those of
 * a form.
 *
 * @module
 */
import { inject, provide, type InjectionKey } from 'vue'

/**
 * Key that a field finds in a filter.
 */
const FILTER: InjectionKey<boolean> = Symbol('filter')

/**
 * Lets the fields in the component that is being set up know that they belong to a filter.
 */
export function beginFilter(): void {
  provide(FILTER, true)
}

/**
 * Tells whether the component that is being set up stands in a filter, or the function that is being rendered.
 *
 * @returns Whether it neither has to be filled in nor says that it may stay empty.
 */
export function isInFilter(): boolean {
  return inject(FILTER, false)
}
