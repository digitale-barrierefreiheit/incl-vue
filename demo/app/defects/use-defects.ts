/**
 * Defects of the organisation in which people work.
 *
 * @module
 */
import type { ComputedRef } from 'vue'
import { useOrganisation } from '../organisations/use-organisation.ts'
import { toDefect, type DefectAnswers } from './answers.ts'
import {
  applyChanges,
  DEFECTS,
  FIXED_EARLIER,
  NO_CHANGES,
  type Defect,
  type DefectChanges,
} from './defects.ts'

/**
 * Defects of an organisation and everything that people can do with them. All of it is gone after the page has loaded
 * again.
 */
export interface OrganisationDefects {
  /** All open defects, with the new ones first. */
  defects: ComputedRef<Defect[]>
  /** How many defects are fixed. */
  fixedCount: ComputedRef<number>
  /** The defect that the address of the page names, open or fixed, unless somebody has deleted it. */
  current: ComputedRef<Defect | undefined>
  /** Tells whether a defect is fixed. */
  isFixed: (slug: string) => boolean
  /** Adds a defect with the answers and returns it. */
  add: (answers: DefectAnswers) => Defect
  /** Closes defects that are fixed. */
  fix: (slugs: string[]) => void
  /** Opens fixed defects again. */
  reopen: (slugs: string[]) => void
  /** Deletes defects. */
  remove: (slugs: string[]) => void
}

/**
 * Gives access to the defects of the organisation in the address.
 *
 * @returns The defects and what people can do with them.
 */
export function useDefects(): OrganisationDefects {
  const organisation = useOrganisation()
  const route = useRoute()
  const allChanges = useState<Record<string, DefectChanges>>('defect-changes', () => ({}))
  const slug = computed(() => organisation.value?.slug ?? '')
  const changes = computed({
    get: () => allChanges.value[slug.value] ?? NO_CHANGES,
    set: (latest) => {
      allChanges.value = { ...allChanges.value, [slug.value]: latest }
    },
  })
  const known = computed(() => applyChanges(DEFECTS[slug.value] ?? [], changes.value))
  const isFixed = (one: string) => changes.value.fixedSlugs.includes(one)
  return {
    defects: computed(() => known.value.filter((defect) => !isFixed(defect.slug))),
    fixedCount: computed(() => (FIXED_EARLIER[slug.value] ?? 0) + changes.value.fixedSlugs.length),
    current: computed(() => known.value.find((defect) => defect.slug === route.params.defect)),
    isFixed,
    add: (answers) => {
      const everKnown = [...(DEFECTS[slug.value] ?? []), ...changes.value.added]
      const takenSlugs = everKnown.map((defect) => defect.slug)
      const defect = toDefect(answers, takenSlugs)
      changes.value = { ...changes.value, added: [defect, ...changes.value.added] }
      return defect
    },
    fix: (slugs) => {
      changes.value = { ...changes.value, fixedSlugs: [...changes.value.fixedSlugs, ...slugs] }
    },
    reopen: (slugs) => {
      const fixedSlugs = changes.value.fixedSlugs.filter((one) => !slugs.includes(one))
      changes.value = { ...changes.value, fixedSlugs }
    },
    remove: (slugs) => {
      changes.value = { ...changes.value, deletedSlugs: [...changes.value.deletedSlugs, ...slugs] }
    },
  }
}
