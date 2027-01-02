/**
 * Pages that an app opens without loading them anew. The browser then neither closes a menu nor moves the
 * focus, so people who do not see the page would not notice that it is another one.
 *
 * @module
 */
import { getCurrentInstance, nextTick, onMounted } from 'vue'
import { useRoutedApp, type AppRoute, type AppRouter } from '../shared/app-router.ts'
import { afterDrawing } from '../shared/drawing.ts'
import { readSectionId } from '../shared/page-address.ts'
import { findSectionTitle } from '../shared/section-title.ts'
import { focusText } from '../shared/text-focus.ts'
import { focusPlace, restorePage, type LeftPage } from './left-page.ts'
import { announceNewPage } from './new-page.ts'
import { rememberPages, type Arrival } from './page-memory.ts'
import { describeTitle, watchPageTitle } from './page-title.ts'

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
 * Shows a new page as if the browser had loaded it: with closed menus, and with the focus on its title. The focus follows
 * only after the router has scrolled: otherwise the title could leave a low window again, and some screen readers say
 * nothing about content that is newer than the focus.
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
  announceNewPage()
  if (title) describeTitle(title)
  afterDrawing(() => {
    const beginning = findSectionTitle(readSectionId(hash)) ?? title
    if (beginning && isFocusFree(focusedBefore)) focusText(beginning)
  })
}

/**
 * Shows a page to which people have come back as they left it, also where the router leads them to the
 * beginning of the page because it does not know the place.
 *
 * @param page - What the page was like. After the app was loaded anew, only the router knows its place.
 * @param focusedBefore - Element that had the focus when the page changed.
 * @param isStillThere - Whether nobody has left the page again, as with a second „Zurück“ right after the
 *   first one.
 */
function returnToPage(
  page: LeftPage | undefined,
  focusedBefore: Element | null,
  isStillThere: () => boolean,
): void {
  if (page) restorePage(page)
  else announceNewPage()
  afterDrawing(() => {
    if (!isStillThere()) return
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
  let latestArrival: Arrival | undefined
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
    const arrival = goOn()
    const { hasReturned, leftPage } = arrival
    const focusedBefore = document.activeElement
    const isStillThere = (): boolean => arrival === latestArrival
    latestArrival = arrival
    if (leadsToOtherPage(to, from)) {
      titleWatch?.disconnect()
      titleWatch = watchPageTitle((title) => {
        if (hasReturned) returnToPage(leftPage, focusedBefore, isStillThere)
        else void nextTick(() => beginPage(title, to.hash, focusedBefore))
      })
    } else if (hasReturned && leftPage) {
      requestAnimationFrame(() => returnToPage(leftPage, focusedBefore, isStillThere))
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
