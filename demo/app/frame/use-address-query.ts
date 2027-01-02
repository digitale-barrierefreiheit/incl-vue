/**
 * What the address of a page says behind its question mark.
 *
 * @module
 */
import type { ComputedRef } from 'vue'

/**
 * Reads the values of a name in the address. All pages are finished files, which do not know them, so they count only
 * after the app has taken over the page.
 *
 * @param name - Name in the address, such as `suche`.
 * @returns All values with this name.
 */
export function useAddressQuery(name: string): ComputedRef<string[]> {
  const route = useRoute()
  const isRunning = ref(!useNuxtApp().isHydrating)
  onMounted(() => {
    isRunning.value = true
  })
  return computed(() =>
    isRunning.value ? [route.query[name] ?? []].flat().map((value) => value ?? '') : [],
  )
}
