/**
 * Title of every page as it stands in the browser.
 *
 * @module
 */
import type { MaybeRefOrGetter } from 'vue'
import { useSuccess } from '../forms/use-success.ts'

/**
 * What stands around the name of a page.
 */
export interface TitleParts {
  /** Word before everything else, if people have to notice it first. */
  warning?: string
  /** Names behind that of the page, from the inside out. */
  places: string[]
}

/**
 * Puts the name of every page between what people have just finished and the place where they are, such as „Prüfung
 * angelegt: Katalog – Bücherei Musterstadt – Prüfbuch“.
 *
 * @param parts - What stands around the name.
 */
export function useBrowserTitle(parts: MaybeRefOrGetter<TitleParts>): void {
  const success = useSuccess()
  useHead({
    titleTemplate: computed(() => {
      const { warning, places } = toValue(parts)
      const beginnings = [warning, success.value?.words].filter(Boolean)
      return [[...beginnings, '%s'].join(': '), ...places].join(' – ')
    }),
  })
}
