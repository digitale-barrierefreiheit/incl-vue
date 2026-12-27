/**
 * Changes of the list of a carousel that do not come from its buttons or its keys.
 *
 * @module
 */
import { onBeforeUnmount, onMounted, type ShallowRef } from 'vue'

/**
 * Lets the carousel that is being set up notice when its list gets another width, or when the app adds or removes items.
 *
 * @param list - List of the carousel.
 * @param adaptToWidth - Called with every new width.
 * @param adaptToItems - Called after items have come or gone.
 */
export function useListChanges(
  list: Readonly<ShallowRef<HTMLElement | null>>,
  adaptToWidth: () => void,
  adaptToItems: () => void,
): void {
  let observers: (ResizeObserver | MutationObserver)[] = []
  onMounted(() => {
    const widths = new ResizeObserver(adaptToWidth)
    const items = new MutationObserver(adaptToItems)
    widths.observe(list.value!)
    items.observe(list.value!, { childList: true })
    observers = [widths, items]
  })
  onBeforeUnmount(() => observers.forEach((observer) => observer.disconnect()))
}
