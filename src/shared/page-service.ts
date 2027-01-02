/**
 * What goes on only once for a whole page, however many components need it, such as the tooltips.
 *
 * @module
 */
import { onBeforeMount, onUnmounted } from 'vue'

/**
 * Creates something that goes on as long as a component on the page needs it.
 *
 * @param begin - Begins with it, and returns what ends it.
 * @returns Lets the component that is being set up need it, from just before it appears until it has left. One that takes
 *   the place of another one therefore finds it still going on.
 */
export function createPageService(begin: () => () => void): () => void {
  /**
   * Components that need it now.
   */
  const components = new Set<symbol>()

  /**
   * Ends it, as long as it goes on.
   */
  let end: (() => void) | undefined

  return () => {
    const component = Symbol('component')

    onBeforeMount(() => {
      components.add(component)
      end ??= begin()
    })

    onUnmounted(() => {
      components.delete(component)
      if (components.size > 0) return
      end?.()
      end = undefined
    })
  }
}
