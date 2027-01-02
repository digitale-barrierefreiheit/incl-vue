/**
 * Inspections of the organisation in which people work.
 *
 * @module
 */
import type { ComputedRef } from 'vue'
import { useOrganisation } from '../organisations/use-organisation.ts'
import { INSPECTIONS, type Inspection } from './inspections.ts'

/**
 * Inspections of an organisation and a way to add one.
 */
export interface OrganisationInspections {
  /** All inspections, with the new ones first. */
  inspections: ComputedRef<Inspection[]>
  /** The inspection that the address of the page names, if there is one. */
  current: ComputedRef<Inspection | undefined>
  /** Adds an inspection. It is gone after the page has loaded again. */
  add: (inspection: Inspection) => void
}

/**
 * Gives access to the inspections of the organisation in the address.
 *
 * @returns The inspections and a way to add one.
 */
export function useInspections(): OrganisationInspections {
  const organisation = useOrganisation()
  const route = useRoute()
  const added = useState<Record<string, Inspection[]>>('added-inspections', () => ({}))
  const slug = computed(() => organisation.value?.slug ?? '')
  const inspections = computed(() => [
    ...(added.value[slug.value] ?? []),
    ...(INSPECTIONS[slug.value] ?? []),
  ])
  return {
    inspections,
    current: computed(() => inspections.value.find((one) => one.slug === route.params.inspection)),
    add: (inspection) => {
      added.value[slug.value] = [inspection, ...(added.value[slug.value] ?? [])]
    },
  }
}
