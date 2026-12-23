/**
 * Memory of the pages that people have left, for as long as the app runs. Nothing of it is stored.
 *
 * @module
 */
import type { AppRouter, HistoryStep } from '../shared/app-router.ts'
import { describePage, type LeftPage } from './left-page.ts'

/**
 * Links with which people leave a page or go to another place of it. A tab only opens a section.
 */
const LINKS = 'a[href]:not([role="tab"])'

/**
 * Entry of the browser history to which people have come.
 */
export interface Arrival {
  /** Whether they have gone back or forward to it. */
  hasReturned: boolean
  /** What its page was like when they left it, if that is known. */
  leftPage: LeftPage | undefined
}

/**
 * Names the current entry of the browser history. Vue Router counts the entries, so that two visits of a
 * page have two names. The address is no name, because it changes when people choose a section of Tabs.
 *
 * @returns The place of the entry in the history.
 */
function nameHistoryEntry(): string {
  return `${window.history.state?.position}`
}

/**
 * Tells whether a link leads to a section of the page that people see. The browser itself then scrolls
 * there, before the router hears of it.
 *
 * @param link - Link of the page.
 * @returns Whether the link leads to a section of this page.
 */
function leadsToSection(link: HTMLElement): boolean {
  const [page] = window.location.href.split('#')
  return link instanceof HTMLAnchorElement && link.href.startsWith(`${page}#`)
}

/**
 * Starts to remember what every page was like when people left it, and which link they followed there.
 *
 * @param router - Router of the app.
 * @param signal - Ends when the app ends.
 * @returns A function that goes on to the entry to which people have come. What is known of it and of the way
 *   there is forgotten then, because it holds only until people do something there.
 */
export function rememberPages(router: AppRouter, signal: AbortSignal): () => Arrival {
  const leftPages = new Map<string, LeftPage>()
  let entry = nameHistoryEntry()
  let latestReturn: string | undefined
  let clickedLink: HTMLElement | null = null
  let pageBeforeScrolling: LeftPage | undefined

  /**
   * Remembers which link people click, also with the Enter key, and the page before the browser scrolls to
   * one of its sections.
   *
   * @param event - Click anywhere on the page.
   */
  function noteLink({ target }: MouseEvent): void {
    const link = target instanceof Element ? target.closest<HTMLElement>(LINKS) : null
    clickedLink = link
    pageBeforeScrolling = link && leadsToSection(link) ? describePage(link) : undefined
  }

  /**
   * Remembers the page before the browser scrolls to the place that it knows of an earlier entry.
   *
   * @param _to - Address to which people go.
   * @param _from - Address that they leave.
   * @param step - Step in the history.
   */
  function noteReturn(_to: string, _from: string, { delta }: HistoryStep): void {
    if (!delta) return
    latestReturn = nameHistoryEntry()
    pageBeforeScrolling = describePage(null)
  }

  document.addEventListener('click', noteLink, { capture: true, signal })
  const stopListening = router.options.history?.listen(noteReturn)
  signal.addEventListener('abort', () => stopListening?.())

  return () => {
    leftPages.set(entry, pageBeforeScrolling ?? describePage(clickedLink))
    entry = nameHistoryEntry()
    const arrival = { hasReturned: latestReturn === entry, leftPage: leftPages.get(entry) }
    leftPages.delete(entry)
    pageBeforeScrolling = undefined
    clickedLink = null
    latestReturn = undefined
    return arrival
  }
}
