/**
 * Address of the organisation in which people work.
 *
 * @module
 */
import type { ComputedRef } from 'vue'
import { ORGANISATIONS } from './organisations.ts'
import { useOrganisation } from './use-organisation.ts'

/**
 * Finds the address of the overview, below which all pages of an organisation stand.
 *
 * @returns The address, such as `/buecherei`. On a page that belongs to no organisation it is that of the one in which
 *   Kim has worked last.
 */
export function useOrganisationAddress(): ComputedRef<string> {
  const organisation = useOrganisation()
  return computed(() => `/${(organisation.value ?? ORGANISATIONS[0]!).slug}`)
}
