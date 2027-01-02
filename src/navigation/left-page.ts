/**
 * Pages that people have left. When they come back, they find a page as they left it, as in a browser that
 * loads every page anew.
 *
 * @module
 */
import { focusText } from '../shared/text-focus.ts'
import { isInWindow } from '../shared/visibility.ts'
import { findColumn, isBesideText, makeRoom } from './column.ts'
import { FOLDING_MENU } from './menu-room.ts'

/**
 * Headings of a page, from which people know best where they are.
 */
const HEADINGS = ':is(h1, h2, h3, h4, h5, h6)'

/**
 * Texts of a page.
 */
const TEXTS = `main :is(${HEADINGS}, p, li, dt, dd, td, th, figure, blockquote, pre)`

/**
 * Link of a page, by which it can be found again after the page was built anew.
 */
interface FoundLink {
  /** Address as the page writes it. */
  href: string
  /** Place among the links with the same address. */
  position: number
}

/**
 * Navigation of a page.
 */
interface NavigationState {
  /** Whether someone has opened its menu. */
  isMenuOpen: boolean
  /** Which of its groups are open, in their order. */
  openGroups: boolean[]
  /** How far it was scrolled, if it scrolls by itself. */
  scrollTop: number
}

/**
 * What a page was like when people left it.
 */
export interface LeftPage {
  /** Link that they followed, unless they left the page in another way. */
  link: FoundLink | undefined
  /** Navigations of the page in their order. */
  navigations: NavigationState[]
  /** Place to which the window was scrolled. */
  place: ScrollToOptions
}

/**
 * Lists the navigations of the page.
 *
 * @returns The navigations in their order.
 */
function listNavigations(): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>('.navigation')]
}

/**
 * Finds the menu of a navigation, unless its entries are always there.
 *
 * @param navigation - Navigation of the page.
 * @returns The menu, or `null` without one that people open and close.
 */
function findMenu(navigation: HTMLElement): HTMLDetailsElement | null {
  return navigation.querySelector<HTMLDetailsElement>(FOLDING_MENU)
}

/**
 * Lists the groups of a navigation.
 *
 * @param navigation - Navigation of the page.
 * @returns The groups in their order.
 */
function listGroups(navigation: HTMLElement): HTMLDetailsElement[] {
  return [...navigation.querySelectorAll<HTMLDetailsElement>('.navigation-group')]
}

/**
 * Lists the links of the page with an address.
 *
 * @param href - Address as the page writes it.
 * @returns The links in their order.
 */
function listLinksTo(href: string): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>('a[href]')].filter(
    (link) => link.getAttribute('href') === href,
  )
}

/**
 * Finds a link again after the page was built anew.
 *
 * @param link - Link that people have followed, if it is known.
 * @returns The link, if the page still has it.
 */
function findLink(link: FoundLink | undefined): HTMLElement | undefined {
  return link && listLinksTo(link.href)[link.position]
}

/**
 * Describes the page before people leave it.
 *
 * @param link - Link that they have followed, if they have.
 * @returns What the page is like.
 */
export function describePage(link: HTMLElement | null): LeftPage {
  const href = link?.getAttribute('href')
  return {
    link: link && href ? { href, position: listLinksTo(href).indexOf(link) } : undefined,
    navigations: listNavigations().map((navigation) => ({
      isMenuOpen: findMenu(navigation)?.open ?? false,
      openGroups: listGroups(navigation).map(({ open }) => open),
      scrollTop: findColumn(navigation).scrollTop,
    })),
    place: { left: window.scrollX, top: window.scrollY },
  }
}

/**
 * Shows a navigation as people have left it.
 *
 * @param navigation - Navigation of the page.
 * @param state - What the navigation was like.
 */
function restoreNavigation(navigation: HTMLElement, state: NavigationState): void {
  const menu = findMenu(navigation)
  if (menu) menu.open = state.isMenuOpen
  listGroups(navigation).forEach((group, position) => {
    group.open = state.openGroups[position] ?? group.open
  })
  const column = findColumn(navigation)
  if (isBesideText(column)) makeRoom(column, state.scrollTop)
  column.scrollTop = state.scrollTop
}

/**
 * Shows the page as people have left it. A carousel shows the item whose link they have followed.
 *
 * @param page - What the page was like.
 */
export function restorePage({ link, navigations, place }: LeftPage): void {
  findLink(link)
    ?.closest('.carousel-item')
    ?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' })
  listNavigations().forEach((navigation, position) => {
    const state = navigations[position]
    if (state) restoreNavigation(navigation, state)
  })
  window.scrollTo({ ...place, behavior: 'instant' })
}

/**
 * Moves the focus to the link that people have followed, or to a text if the link is not in the window: to
 * the first heading, else to the first other text. The page does not scroll.
 *
 * @param link - Link that they have followed, if it is known.
 */
export function focusPlace(link: FoundLink | undefined): void {
  const followedLink = findLink(link)
  const texts = [...document.querySelectorAll<HTMLElement>(TEXTS)].filter(isInWindow)
  const place =
    followedLink && isInWindow(followedLink)
      ? followedLink
      : (texts.find((text) => text.matches(HEADINGS)) ?? texts[0])
  if (place) focusText(place, { preventScroll: true })
}
