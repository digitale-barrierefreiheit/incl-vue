/**
 * News of a page that an app opens without loading it anew. Menus and groups that people have opened on the
 * old page would stay open then.
 *
 * @module
 */
import { onBeforeUnmount, onMounted } from 'vue'

/**
 * What the components on the page do as soon as a new page stands there.
 */
const beginnings = new Set<() => void>()

/**
 * Lets the component that is being set up do something with every new page, but not with one to which people
 * come back.
 *
 * @param begin - Called as soon as the page stands there.
 */
export function onNewPage(begin: () => void): void {
  onMounted(() => beginnings.add(begin))
  onBeforeUnmount(() => beginnings.delete(begin))
}

/**
 * Tells the components that a new page stands there.
 */
export function announceNewPage(): void {
  beginnings.forEach((begin) => begin())
}
