/**
 * Tells developers about a use of a component that would leave people without help.
 *
 * @module
 */
import { warn, watchPostEffect } from 'vue'

/**
 * Warns in the console of the browser whenever the component that is being set up is used in a wrong
 * way. An app built for production stays silent.
 *
 * @param isWrong - Tells whether the use is wrong now.
 * @param message - What is wrong and how to correct it.
 */
export function warnWhen(isWrong: () => boolean, message: string): void {
  watchPostEffect(() => {
    if (isWrong()) warn(message)
  })
}
