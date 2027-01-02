/**
 * Finds out which link of a navigation leads to the place where someone is.
 *
 * @module
 */
import { readSectionId } from './page-address.ts'

/**
 * Why a link is the current one: it leads to the page itself, to the area in which the page lies, or to
 * the section of the page that someone is reading.
 */
export type CurrentMark = 'page' | 'area' | 'section'

/**
 * Link of a navigation.
 */
export interface Destination {
  /** Path, address or section to which the link leads. */
  to: string
  /** Mark that the app gives to the link, or `none` if the link shall never have one. */
  current?: CurrentMark | 'none'
  /**
   * Whether the link can only be the current one on the very page to which it leads, as in a tree, and neither
   * on the pages below that one nor for a section.
   */
  isPageOnly?: boolean
}

/**
 * Place where someone is.
 */
export interface Place {
  /** Address of the page, or `undefined` as long as nobody knows it. */
  page: URL | undefined
  /** Id of the section that they are reading. */
  sectionId: string | undefined
}

/**
 * Link that leads to the place where someone is.
 */
interface Match {
  /** Why the link is a current one. */
  mark: CurrentMark
  /** How exactly the link leads there; more than one may, and the most exact one counts. */
  exactness: number
}

/**
 * Host of every app, whose real one nobody knows on the server.
 */
const APP = 'https://app.invalid'

/**
 * Exactness of a link to the page itself. No area reaches it, because its exactness is only the length
 * of its path.
 */
const PAGE_EXACTNESS = 1_000_000

/**
 * Exactness of a link to a section of the page.
 */
const SECTION_EXACTNESS = 2 * PAGE_EXACTNESS

/**
 * Reads an address.
 *
 * @param address - Path or address.
 * @param base - Address of the page on which it stands.
 * @returns The whole address, or `undefined` if it is none.
 */
function parseAddress(address: string, base: string): URL | undefined {
  try {
    return new URL(address, base)
  } catch {
    return undefined
  }
}

/**
 * Reads the address of a page.
 *
 * @param address - Path of the page with its query and its hash, if somebody knows it.
 * @returns The whole address, or `undefined` as long as nobody knows it.
 */
export function readPage(address: string | undefined): URL | undefined {
  return address === undefined ? undefined : parseAddress(address, APP)
}

/**
 * Reads the path of an address, the same with and without a slash at its end.
 *
 * @param address - Address of a page.
 * @returns The path without a slash at its end, empty for the home page.
 */
function readPath(address: URL): string {
  return address.pathname.replace(/\/$/, '')
}

/**
 * Tells whether an address leads to a page. What the page is asked for beside that, such as the next part
 * of a list, does not matter, but what the address asks for has to agree.
 *
 * @param target - Address to which a link leads.
 * @param page - Address of the page.
 * @returns Whether both are the same page.
 */
function isSamePage(target: URL, page: URL): boolean {
  return (
    readPath(target) === readPath(page) &&
    [...target.searchParams].every(([name, value]) =>
      page.searchParams.getAll(name).includes(value),
    )
  )
}

/**
 * Tells whether a page lies in an area. The home page is no area, because every address begins like
 * its own.
 *
 * @param target - Address to which a link leads.
 * @param page - Address of the page.
 * @returns Whether the address of the page begins with that of the area.
 */
function liesInArea(target: URL, page: URL): boolean {
  const area = readPath(target)
  return area !== '' && !target.search && readPath(page).startsWith(`${area}/`)
}

/**
 * Tells whether a link leads to the page that is open.
 *
 * @param to - Path or address to which the link leads.
 * @param address - Path of the open page with its query and its hash, if somebody knows it.
 * @returns Whether it does.
 */
export function leadsToPage(to: string, address: string | undefined): boolean {
  const page = readPage(address)
  const target = page && parseAddress(to, page.href)
  return target !== undefined && target.origin === page!.origin && isSamePage(target, page!)
}

/**
 * Finds the section of the current page to which a link leads.
 *
 * @param to - Path, address or section to which the link leads.
 * @param page - Address of the page.
 * @returns Id of the section, or `undefined` if the link leads to a whole page or to another one.
 */
export function findSectionOnPage(to: string, page: URL): string | undefined {
  const target = parseAddress(to, page.href)
  const isOnPage = target?.origin === page.origin && isSamePage(target, page)
  return isOnPage ? readSectionId(to) : undefined
}

/**
 * Finds out whether and how exactly a link leads to the place where someone is.
 *
 * @param destination - Link of a navigation.
 * @param place - Place where someone is.
 * @returns The mark of the link and its exactness, or `undefined` if it leads elsewhere.
 */
export function matchDestination(
  { to, current, isPageOnly }: Destination,
  { page, sectionId }: Place,
): Match | undefined {
  if (current === 'none') return undefined
  if (current) return { mark: current, exactness: Infinity }
  const target = page && parseAddress(to, page.href)
  if (!target || target.origin !== page.origin) return undefined
  if (readSectionId(to) !== undefined) {
    const isRead =
      !isPageOnly && sectionId !== undefined && findSectionOnPage(to, page) === sectionId
    return isRead ? { mark: 'section', exactness: SECTION_EXACTNESS } : undefined
  }
  if (isSamePage(target, page)) {
    return { mark: 'page', exactness: PAGE_EXACTNESS + target.search.length }
  }
  const isInArea = !isPageOnly && liesInArea(target, page)
  return isInArea ? { mark: 'area', exactness: readPath(target).length } : undefined
}

/**
 * Finds the link that leads most exactly to the place where someone is.
 *
 * @param destinations - Links of a navigation.
 * @param place - Place where someone is.
 * @returns The link, the first one of several with the same destination, or `undefined` if none leads
 *   there.
 */
export function findClosest(destinations: Destination[], place: Place): Destination | undefined {
  let closest: Destination | undefined
  let greatest = 0
  for (const destination of destinations) {
    const exactness = matchDestination(destination, place)?.exactness ?? 0
    if (exactness > greatest) [closest, greatest] = [destination, exactness]
  }
  return closest
}
