/**
 * Branches of a tree that open by themselves: those around the current entry, and when a page loads that has none,
 * the first branch, as an example of what a click on a title does. No branch closes by itself.
 *
 * @module
 */
import {
  computed,
  getCurrentInstance,
  inject,
  onBeforeMount,
  onMounted,
  provide,
  shallowRef,
  watch,
  type ComputedRef,
  type InjectionKey,
  type Ref,
  type WritableComputedRef,
} from 'vue'
import { useRoutedApp } from '../shared/app-router.ts'
import { hasProp } from '../shared/node-props.ts'

/**
 * Tells a branch whether it is the example of its tree. Each branch asks once, in the order of the page.
 */
type ExampleFinder = () => ComputedRef<boolean>

/**
 * Key of the function that finds the example of a tree.
 */
const EXAMPLE: InjectionKey<ExampleFinder> = Symbol('example of a tree')

/**
 * Makes the first branch the example of the tree that is being set up, as long as the tree has no current entry.
 *
 * @param currentEntry - Current entry of the tree, `undefined` without one.
 */
export function provideExample(currentEntry: Ref<unknown>): void {
  let hasFirst = false
  provide(EXAMPLE, () => {
    const isFirst = !hasFirst
    hasFirst = true
    return computed(() => isFirst && currentEntry.value === undefined)
  })
}

/**
 * Finds out whether the branch that is being set up is open. What the server has sent stays as it is. Without a
 * server, a branch waits with the example until the app knows its first page, because it would have to close again if
 * the current entry then lies elsewhere.
 *
 * @param open - Model of the branch, `undefined` until somebody has decided it.
 * @param holdsCurrentEntry - Whether the current entry lies in the branch.
 * @returns Whether the branch is open now. People and the browser change it.
 */
export function useBranchOpening(
  open: Ref<boolean | undefined>,
  holdsCurrentEntry: Ref<boolean>,
): WritableComputedRef<boolean> {
  const branch = getCurrentInstance()!
  const isFromServer = branch.vnode.el !== null
  const { $router: router } = useRoutedApp()
  const isExample = inject(EXAMPLE, undefined)?.()
  const isWaiting = shallowRef(false)
  const opensByItself = computed(
    () => holdsCurrentEntry.value || (isExample?.value === true && !isWaiting.value),
  )
  const isOpen = computed({
    get: () => open.value ?? opensByItself.value,
    set: (isOpenNow) => {
      open.value = isOpenNow
    },
  })

  onBeforeMount(() => {
    isWaiting.value = !isFromServer
  })
  onMounted(async () => {
    if (isWaiting.value) await router?.isReady()
    isWaiting.value = false
    open.value ??= opensByItself.value
  })
  watch(holdsCurrentEntry, (holdsIt) => {
    if (holdsIt && !hasProp(branch.vnode, 'open')) open.value = true
  })
  return isOpen
}
