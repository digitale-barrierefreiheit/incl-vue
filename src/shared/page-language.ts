/**
 * Language of the page, in which components write what depends on it, such as the names of days.
 *
 * @module
 */
import { onMounted, readonly, ref, type Ref } from 'vue'

/**
 * Language of the words that the components bring themselves.
 */
const OWN_LANGUAGE = 'de'

/**
 * Finds out in which language the words around the component that is being set up stand. The server does not know the
 * page, so everything begins in German and changes in the browser if the page says otherwise.
 *
 * @param element - Returns an element of the component.
 * @returns The language as HTML names it, such as `de`.
 */
export function usePageLanguage(
  element: () => HTMLElement | null | undefined,
): Readonly<Ref<string>> {
  const language = ref(OWN_LANGUAGE)
  onMounted(() => {
    language.value = element()?.closest<HTMLElement>('[lang]')?.lang || OWN_LANGUAGE
  })
  return readonly(language)
}
