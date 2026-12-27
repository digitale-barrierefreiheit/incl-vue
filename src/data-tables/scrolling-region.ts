/**
 * Region around a table. It scrolls to the side if the table does not fit into it, and only then the Tab key stops
 * there, so that people can scroll it with the arrow keys.
 *
 * @module
 */
import { onBeforeUnmount, onMounted, shallowRef, type Ref } from 'vue'

/**
 * Follows whether the region of the component that is being set up scrolls. The server cannot know that, so its HTML
 * always has a region that people can reach.
 *
 * @param region - Region around the table.
 * @returns Whether the Tab key has to reach the region.
 */
export function useScrollingRegion(
  region: Readonly<Ref<HTMLElement | null>>,
): Readonly<Ref<boolean>> {
  const isReachable = shallowRef(true)
  const listeners = new AbortController()
  let sizes: ResizeObserver | undefined

  /**
   * Measures whether the table fits. A region that has the focus keeps it until people go on, or it would get lost.
   */
  function measure(): void {
    const element = region.value
    if (!element) return
    const scrolls = element.scrollWidth > element.clientWidth + 1
    if (scrolls || element !== document.activeElement) isReachable.value = scrolls
    else
      element.addEventListener('focusout', () => setTimeout(measure), {
        once: true,
        signal: listeners.signal,
      })
  }

  onMounted(() => {
    sizes = new ResizeObserver(measure)
    sizes.observe(region.value!)
    sizes.observe(region.value!.firstElementChild!)
    measure()
  })
  onBeforeUnmount(() => {
    sizes?.disconnect()
    listeners.abort()
  })
  return isReachable
}
