/**
 * Pages that people have left. When they come back, they find a page as they left it, as in a browser that
 * loads every page anew.
 *
 * @module
 */
import { focusText } from './text-focus.ts'
import { isInWindow } from './visibility.ts'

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
 * Finds the menu of a navigation, unless a wide row shows its entries anyway.
 *
 * @param navigation - Navigation of the page.
 * @returns The menu, or `null` without one that people open and close.
 */
function findMenu(navigation: HTMLElement): HTMLDetailsElement | null {
  return navigation.querySelector<HTMLDetailsElement>('.navigation-menu:not([data-has-room])')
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
      scrollTop: navigation.scrollTop,
    })),
    place: { left: window.scrollX, top: window.scrollY },
  }
}

/**
 * Shows the page as people have left it.
 *
 * @param page - What the page was like, as far as it is known.
 */
export function restorePage({ navigations, place }: Partial<LeftPage>): void {
  listNavigations().forEach((navigation, position) => {
    const state = navigations?.[position]
    const menu = findMenu(navigation)
    if (menu) menu.open = state?.isMenuOpen ?? false
    if (state) navigation.scrollTop = state.scrollTop
  })
  if (place) window.scrollTo({ ...place, behavior: 'instant' })
}

/**
 * Closes the menus of the page, as when it opens for the first time.
 */
export function closeMenus(): void {
  restorePage({})
}

/**
 * Moves the focus to the link that people have followed, or to a text if the link is not in the window: to
 * the first heading, else to the first other text. The page does not scroll.
 *
 * @param link - Link that they have followed, if it is known.
 */
export function focusPlace(link: FoundLink | undefined): void {
  const followedLink = link && listLinksTo(link.href)[link.position]
  const texts = [...document.querySelectorAll<HTMLElement>(TEXTS)].filter(isInWindow)
  const place =
    followedLink && isInWindow(followedLink)
      ? followedLink
      : (texts.find((text) => text.matches(HEADINGS)) ?? texts[0])
  if (place) focusText(place, { preventScroll: true })
}
