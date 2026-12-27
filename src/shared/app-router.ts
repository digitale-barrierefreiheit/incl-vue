/**
 * Router of an app, which opens the pages of the app without loading them anew: Vue Router, also in an
 * app with Nuxt. The library finds it where every template of the app does, so that it does not depend
 * on one.
 *
 * @module
 */
import { getCurrentInstance } from 'vue'

/**
 * Page that a router opens.
 */
export interface AppRoute {
  /** Path of the page. */
  path: string
  /** Path of the page with its query and its hash. */
  fullPath: string
  /** Section of the page to which the address leads, from the `#` on, or an empty text. */
  hash: string
  /** Descriptions of the page in the router; none before the router has opened its first page. */
  matched: readonly unknown[]
}

/**
 * Step between two entries of the browser history.
 */
export interface HistoryStep {
  /** Number of entries that people have gone forward, or back; 0 for a new entry. */
  delta: number
}

/**
 * Function that hears of every entry that the browser itself opens.
 */
type HistoryListener = (to: string, from: string, step: HistoryStep) => void

/**
 * Router, as far as the components need it.
 */
export interface AppRouter {
  /** Settings of the router. */
  options: {
    /** Entries of the browser history; missing in an app with Nuxt that has a single page. */
    history?: {
      /** Beginning of every address of the app. */
      base: string
      /** Address at which the app stands, without its beginning. */
      location: string
      /** Calls a function whenever the browser itself has opened another entry of the history. */
      listen: (callback: HistoryListener) => () => void
      /** Gives the current entry another address, without opening a page. */
      replace: (location: string) => void
    }
  }
  /** Waits until the router has opened its first page, whose parts it may have to load. */
  isReady: () => Promise<void>
  /** Calls a function whenever the router has opened a page, or has failed to do so. */
  afterEach: (callback: (to: AppRoute, from: AppRoute, failure?: unknown) => void) => () => void
}

/**
 * What an app with a router offers to all of its templates. An app without one offers nothing of it.
 */
export interface RoutedApp {
  /** Page that the app shows; reactive. */
  readonly $route?: AppRoute
  /** Router of the app. */
  readonly $router?: AppRouter
}

/**
 * Finds the app of the component that is being set up.
 *
 * @returns The app with its router, if it has one.
 */
export function useRoutedApp(): RoutedApp {
  return getCurrentInstance()!.appContext.config.globalProperties as RoutedApp
}

/**
 * Tells whether a router keeps the pages of the app behind the `#` of the address. A link that names
 * only a section would then open a page of this name, unless the router itself opens it.
 *
 * @param router - Router of the app, if it has one.
 * @returns Whether the `#` belongs to the router.
 */
export function ownsHash(router: AppRouter | undefined): boolean {
  return router?.options.history?.base.includes('#') ?? false
}
