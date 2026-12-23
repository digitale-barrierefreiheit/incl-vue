/**
 * Tells developers about a use of a component that would leave people without help.
 *
 * @module
 */
import { onMounted, warn, watch } from 'vue'

/**
 * Warns in the console of the browser as soon as the component that is being set up is used in a wrong
 * way, and again only after its use has been right in the meantime. An app built for production stays
 * silent.
 *
 * @param isWrong - Tells whether the use is wrong now.
 * @param message - What is wrong and how to correct it.
 */
export function warnWhen(isWrong: () => boolean, message: string): void {
  onMounted(() =>
    watch(isWrong, (isWrongNow) => isWrongNow && warn(message), { immediate: true, flush: 'post' }),
  )
}
