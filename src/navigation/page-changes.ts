/**
 * Pages that an app opens without loading them anew. The browser then neither closes a menu nor moves the
 * focus, so people who do not see the page would not notice that it is another one.
 *
 * @module
 */
import { getCurrentInstance, nextTick, onMounted } from 'vue'
import { useRoutedApp, type AppRoute, type AppRouter } from '../shared/app-router.ts'
import { readSectionId } from '../shared/page-address.ts'
import { closeMenus, focusPlace, restorePage, type LeftPage } from './left-page.ts'
import { rememberPages } from './page-memory.ts'
import { watchPageTitle } from './page-title.ts'
import { findSectionTitle } from './section-title.ts'
import { focusText } from './text-focus.ts'

/**
 * Routers whose pages are followed already, because an app has several navigations.
 */
const followedRouters = new WeakSet<AppRouter>()

/**
 * Tells whether a page change leads to another page, and not only to another part of the same one.
 *
 * @param to - Page that the router has opened.
 * @param from - Page that it has left. Before the first one it stands at an empty address.
 * @returns Whether people have left one page for another.
 */
function leadsToOtherPage(to: AppRoute, from: AppRoute): boolean {
  const isFirstPage = from.matched.length === 0 && from.path === '/'
  return !isFirstPage && to.path !== from.path
}

/**
 * Tells whether the focus may move to a page that has just opened. It stays with someone who fills in a
 * field that changes the page, such as a search, and wherever somebody has put it in the meantime.
 *
 * @param focusedBefore - Element that had the focus when the page changed.
 * @returns Whether nobody needs the focus where it is.
 */
export function isFocusFree(focusedBefore: Element | null): boolean {
  const focused = document.activeElement
  if (focused === document.body) return true
  return focused === focusedBefore && !focused?.matches('input, select, textarea')
}

/**
 * Shows a new page as if the browser had loaded it: with closed menus, and with the focus on its title.
 *
 * @param title - Title of the page, if it has one.
 * @param hash - Section of the page to which the address leads, if it leads to one.
 * @param focusedBefore - Element that had the focus when the page changed.
 */
export function beginPage(
  title: HTMLElement | null,
  hash: string,
  focusedBefore: Element | null,
): void {
  closeMenus()
  const beginning = findSectionTitle(readSectionId(hash)) ?? title
  if (beginning && isFocusFree(focusedBefore)) focusText(beginning)
}

/**
 * Calls a function as soon as the router has scrolled. Nuxt does so one frame after the page stands there.
 *
 * @param callback - What waits for it.
 */
function afterScrolling(callback: () => void): void {
  requestAnimationFrame(() => requestAnimationFrame(callback))
}

/**
 * Shows a page to which people have come back as they left it, also where the router leads them to the
 * beginning of the page because it does not know the place.
 *
 * @param page - What the page was like. After the app was loaded anew, only the router knows its place.
 * @param focusedBefore - Element that had the focus when the page changed.
 */
function returnToPage(page: LeftPage | undefined, focusedBefore: Element | null): void {
  restorePage(page ?? {})
  afterScrolling(() => {
    if (page) restorePage(page)
    if (isFocusFree(focusedBefore)) focusPlace(page?.link)
  })
}

/**
 * Follows the pages that a router opens.
 *
 * @param router - Router of the app.
 * @param signal - Ends when the app ends.
 */
function followPages(router: AppRouter, signal: AbortSignal): void {
  const goOn = rememberPages(router, signal)
  let titleWatch: MutationObserver | undefined

  /**
   * Shows the page to which people have come: another one as soon as it has its title and its components
   * are ready, and another place of the same page before the browser draws it.
   *
   * @param to - Page that the router has opened.
   * @param from - Page that it has left.
   * @param failure - Why it has not opened the page, if it has not.
   */
  function changePage(to: AppRoute, from: AppRoute, failure?: unknown): void {
    if (failure) return
    const { hasReturned, leftPage } = goOn()
    const focusedBefore = document.activeElement
    if (leadsToOtherPage(to, from)) {
      titleWatch?.disconnect()
      titleWatch = watchPageTitle((title) => {
        if (hasReturned) returnToPage(leftPage, focusedBefore)
        else void nextTick(() => beginPage(title, to.hash, focusedBefore))
      })
    } else if (hasReturned && leftPage) {
      requestAnimationFrame(() => returnToPage(leftPage, focusedBefore))
    }
  }

  signal.addEventListener('abort', router.afterEach(changePage))
  signal.addEventListener('abort', () => titleWatch?.disconnect())
}

/**
 * Lets the app of the navigation that is being set up show new pages, and pages to which people come back,
 * as if the browser had loaded them. An app without a router leaves that to the browser itself.
 */
export function usePageChanges(): void {
  const { app } = getCurrentInstance()!.appContext
  const { $router: router } = useRoutedApp()
  onMounted(() => {
    if (!router || followedRouters.has(router)) return
    const appEnd = new AbortController()
    followedRouters.add(router)
    followPages(router, appEnd.signal)
    app.onUnmount(() => {
      appEnd.abort()
      followedRouters.delete(router)
    })
  })
}
