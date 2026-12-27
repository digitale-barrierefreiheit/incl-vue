/**
 * Page that people have enlarged with two fingers, as those do who cannot read the small words of a slide on a phone.
 *
 * @module
 */
import { onBeforeUnmount, onMounted, shallowReadonly, shallowRef, type Ref } from 'vue'

/**
 * Scale from which on the page is enlarged. Browsers do not always go back to exactly 1.
 */
const ENLARGED = 1.01

/**
 * Follows the size of the page as long as the component that is being set up is on it.
 *
 * @returns Whether someone has enlarged the page.
 */
export function useEnlargedPage(): Readonly<Ref<boolean>> {
  const isEnlarged = shallowRef(false)

  /**
   * Notes the size of the page.
   */
  function noteScale(): void {
    isEnlarged.value = (window.visualViewport?.scale ?? 1) > ENLARGED
  }

  onMounted(() => {
    window.visualViewport?.addEventListener('resize', noteScale)
    noteScale()
  })
  onBeforeUnmount(() => window.visualViewport?.removeEventListener('resize', noteScale))
  return shallowReadonly(isEnlarged)
}
