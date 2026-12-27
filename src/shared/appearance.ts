/**
 * Tells new parts of a page from those that come with it.
 *
 * @module
 */
import { getCurrentInstance } from 'vue'

/**
 * Tells whether the component that is being set up appears on a page that people already use, instead of coming
 * with it. Nothing that comes with a page may take the focus or announce itself.
 *
 * @returns Whether the component appears later. HTML from the server always comes with the page, although an app
 *   may take over parts of it one after the other.
 */
export function comesLater(): boolean {
  const { root, vnode } = getCurrentInstance()!
  const isFromServer = vnode.el !== null
  return root.isMounted && !isFromServer
}
