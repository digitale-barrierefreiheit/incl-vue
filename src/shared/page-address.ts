/**
 * Address of the page on which a component stands.
 *
 * @module
 */
import { computed, onBeforeUnmount, onMounted, shallowRef, type ComputedRef } from 'vue'
import { useRoutedApp } from './app-router.ts'

/**
 * Events after which an app without a router may stand at another address.
 */
const ADDRESS_EVENTS = ['hashchange', 'popstate']

/**
 * Decodes a part of an address.
 *
 * @param text - Text in which some characters may be encoded, such as `%C3%B6` for `ö`.
 * @returns The decoded text, or the text itself if nobody can decode it, as with a single `%`.
 */
function decode(text: string): string {
  try {
    return decodeURIComponent(text)
  } catch {
    return text
  }
}

/**
 * Reads to which section of its page an address leads.
 *
 * @param address - Address or path, with or without a hash.
 * @returns Id of the section, or `undefined` if the address leads to the whole page.
 */
export function readSectionId(address: string | undefined): string | undefined {
  const start = address?.indexOf('#') ?? -1
  return start < 0 ? undefined : decode(address!.slice(start + 1)) || undefined
}

/**
 * Follows the address of the page: in an app with a router that of the route, already on the server,
 * otherwise the one in the address bar.
 *
 * @returns The path with its query and its hash, or `undefined` as long as nobody knows it: in an app
 *   without a router on the server, and in the browser until the page has been taken over.
 */
export function usePageAddress(): ComputedRef<string | undefined> {
  const app = useRoutedApp()
  const addressBar = shallowRef<string>()

  /**
   * Reads the address in the address bar.
   */
  function readAddressBar(): void {
    const { pathname, search, hash } = window.location
    addressBar.value = pathname + search + hash
  }

  onMounted(() => {
    readAddressBar()
    ADDRESS_EVENTS.forEach((event) => window.addEventListener(event, readAddressBar))
  })
  onBeforeUnmount(() => {
    ADDRESS_EVENTS.forEach((event) => window.removeEventListener(event, readAddressBar))
  })
  return computed(() => app.$route?.fullPath ?? addressBar.value)
}
