/**
 * Branches of a tree that lie in one another.
 *
 * @module
 */
import { inject, provide, type InjectionKey, type Ref } from 'vue'

/**
 * Place of a branch in its tree.
 */
interface BranchPlace {
  /** Level on which the title of the branch stands, 1 for the outermost branches. */
  level: number
  /** Opens the branch and those around it, so that people see what lies in it. */
  reveal: () => void
}

/**
 * Key of the closest branch around a branch.
 */
const BRANCH_AROUND: InjectionKey<BranchPlace> = Symbol('branch around a branch')

/**
 * Finds the place of the branch that is being set up.
 *
 * @param open - Model of the branch.
 * @returns Its place in the tree.
 */
export function useBranchPlace(open: Ref<boolean | undefined>): BranchPlace {
  const around = inject(BRANCH_AROUND, undefined)
  const place: BranchPlace = {
    level: (around?.level ?? 0) + 1,
    reveal: () => {
      open.value = true
      around?.reveal()
    },
  }
  provide(BRANCH_AROUND, place)
  return place
}
