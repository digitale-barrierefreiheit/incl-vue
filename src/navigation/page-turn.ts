/**
 * Pages of a list to which people turn with a pagination. An app that opens them without loading them anew
 * leaves people at the end of the list, and those who do not see it would not notice that it is another
 * one.
 *
 * @module
 */
import { onMounted, watch } from 'vue'
import { useRoutedApp, type AppRouter } from '../shared/app-router.ts'
import { beginPage, isFocusFree } from './page-changes.ts'
import { findPageTitle } from './page-title.ts'

/**
 * Page to which people have turned.
 */
interface TurnedPage {
  /** Address at which the app has opened the page. */
  address: string
  /** Section of the page to which the address leads, from the `#` on, or an empty text. */
  hash: string
  /** Element that had the focus when they turned to it. */
  focusedBefore: Element | null
}

/**
 * Page to which people have turned last, until a pagination shows a page: that one or, if they have gone
 * elsewhere, another one. Where the app builds the page anew, it is not the pagination that they have used.
 */
let latestTurn: TurnedPage | undefined

/**
 * Waits for the page to which the router goes after someone has followed a link of a pagination.
 *
 * @param router - Router of the app.
 */
function followRouter(router: AppRouter): void {
  const focusedBefore = document.activeElement
  const stopFollowing = router.afterEach(({ hash }, _from, failure) => {
    stopFollowing()
    latestTurn = failure ? undefined : { address: window.location.href, hash, focusedBefore }
  })
}

/**
 * Shows the page to which people have turned from its top, with the focus on its title, unless they have
 * gone on in the meantime.
 */
function beginTurnedPage(): void {
  const turnedPage = latestTurn
  latestTurn = undefined
  if (turnedPage?.address !== window.location.href) return
  const { hash, focusedBefore } = turnedPage
  if (!isFocusFree(focusedBefore)) return
  if (!hash) window.scrollTo({ top: 0, behavior: 'instant' })
  beginPage(findPageTitle(), hash, focusedBefore)
}

/**
 * Lets the pages of the pagination that is being set up begin like every other new page.
 *
 * @param getPage - Returns the number of the current page.
 * @returns A function that hears of every click on a link of the pagination, after the app has decided
 *   whether it opens the page itself.
 */
export function usePageTurns(getPage: () => number): (click: MouseEvent) => void {
  const { $router: router } = useRoutedApp()
  onMounted(beginTurnedPage)
  watch(getPage, beginTurnedPage, { flush: 'post' })
  return ({ defaultPrevented }) => {
    if (router && defaultPrevented) followRouter(router)
  }
}
