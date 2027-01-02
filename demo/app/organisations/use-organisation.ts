/**
 * Organisation in which people work at the moment.
 *
 * @module
 */
import type { ComputedRef } from 'vue'
import { findOrganisation, type Organisation } from './organisations.ts'

/**
 * Finds the organisation in the address of the page, also on one that does not exist.
 *
 * @returns The organisation, or nothing on a page that belongs to none.
 */
export function useOrganisation(): ComputedRef<Organisation | undefined> {
  const route = useRoute()
  return computed(() => findOrganisation(route.path.split('/')[1]))
}
