/**
 * Section that the address of the page names behind the `#`. People can so send others the address of a
 * section, and find it again after they have loaded the page anew.
 *
 * @module
 */
import { onBeforeUnmount, onMounted } from 'vue'
import { ownsHash, useRoutedApp, type AppRouter } from '../shared/app-router.ts'
import { readSectionId } from '../shared/page-address.ts'

/**
 * Address of the page, as far as Tabs need it.
 */
export interface SectionAddress {
  /** Reads the id of the section or of another element to which the address leads. */
  read: () => string | undefined
  /** Lets the address name a section, without a new step for „Zurück“. */
  write: (sectionId: string) => void
}

/**
 * Reads to which part of the page the address leads. The route of the app does not know it any more after
 * a component has changed it.
 *
 * @param router - Router of the app, if it has one.
 * @returns Id of the part, or `undefined` if the address leads to the whole page.
 */
function readAddress(router: AppRouter | undefined): string | undefined {
  const location = ownsHash(router) ? router?.options.history?.location : window.location.hash
  return readSectionId(location)
}

/**
 * Lets the address name a section. The router of the app has to know, because it would otherwise write the
 * old address back when people leave the page. It opens no page for that.
 *
 * @param router - Router of the app, if it has one.
 * @param sectionId - Id of the section.
 */
function writeAddress(router: AppRouter | undefined, sectionId: string): void {
  const { hash } = new URL(`#${sectionId}`, window.location.href)
  const history = router?.options.history
  if (history) history.replace(`${history.location.split('#')[0]}${hash}`)
  else window.history.replaceState(window.history.state, '', hash)
}

/**
 * Follows links to a part of the page.
 *
 * @param router - Router of the app, if it has one.
 * @param onLink - Called with the id of the part, also if people follow the same link once more.
 * @returns A function that ends it.
 */
function followLinks(
  router: AppRouter | undefined,
  onLink: (id: string | undefined) => void,
): () => void {
  if (router) {
    return router.afterEach((to, from, failure) => {
      const isRefused = failure && to.fullPath !== from.fullPath
      if (!isRefused) onLink(readSectionId(to.hash))
    })
  }
  const followAddress = (): void => onLink(readAddress(router))
  window.addEventListener('hashchange', followAddress)
  return () => window.removeEventListener('hashchange', followAddress)
}

/**
 * Connects the component that is being set up with the address of the page.
 *
 * @param onLink - Called with the id to which a link leads whenever people or the app follow one.
 * @returns What the component reads from the address and writes into it.
 */
export function useSectionAddress(onLink: (id: string | undefined) => void): SectionAddress {
  const { $router: router } = useRoutedApp()
  let stopFollowing: (() => void) | undefined
  onMounted(() => {
    stopFollowing = followLinks(router, onLink)
  })
  onBeforeUnmount(() => stopFollowing?.())
  return {
    read: () => readAddress(router),
    write: (sectionId) => writeAddress(router, sectionId),
  }
}
