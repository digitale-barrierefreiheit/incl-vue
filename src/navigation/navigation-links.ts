/**
 * What the parts of a navigation know of one another. At most one link is marked, the one that leads most
 * exactly to the place where someone is, so a link and a group have to know all other links.
 *
 * The links make themselves known one after the other, in the order of the page. Until all of them have
 * done so, as on the server, the navigation reads them from its slot. Those inside components of the app
 * are missing there.
 *
 * @module
 */
import {
  computed,
  inject,
  onBeforeUnmount,
  onMounted,
  provide,
  shallowReactive,
  shallowRef,
  type ComputedRef,
  type InjectionKey,
} from 'vue'
import { usePageAddress } from '../shared/page-address.ts'
import {
  findClosest,
  findSectionOnPage,
  matchDestination,
  readPage,
  type CurrentMark,
  type Destination,
} from './destination.ts'
import { useReadSection } from './read-section.ts'

/**
 * Takes in a link, and returns a function that takes it out again.
 */
type LinkRegister = (link: ComputedRef<Destination>) => () => void

/**
 * Finds the mark of a link, or `undefined` if another link has it or none.
 */
type MarkFinder = (link: Destination) => CurrentMark | undefined

/**
 * Key of the register of the closest group or navigation around a link.
 */
const LINK_REGISTER: InjectionKey<LinkRegister> = Symbol('register of links')

/**
 * Key of the function that finds the mark of a link of a navigation.
 */
const MARK_FINDER: InjectionKey<MarkFinder> = Symbol('marks of links')

/**
 * Collects the links inside the component that is being set up.
 *
 * @param readSlot - Reads the links from the slot of the component, until all of them are known.
 * @returns The links in the order of the page.
 */
function collectLinks(readSlot: () => Destination[]): ComputedRef<Destination[]> {
  const registerAround = inject(LINK_REGISTER, undefined)
  const links = shallowReactive(new Set<ComputedRef<Destination>>())
  const isComplete = shallowRef(false)
  provide(LINK_REGISTER, (link) => {
    const removeAround = registerAround?.(link)
    links.add(link)
    return () => {
      removeAround?.()
      links.delete(link)
    }
  })
  onMounted(() => {
    isComplete.value = true
  })
  return computed(() => (isComplete.value ? [...links].map((link) => link.value) : readSlot()))
}

/**
 * Finds the mark that the app gives to a link outside of a navigation, which cannot find it itself.
 *
 * @param link - Link on its own.
 * @returns The mark, or `undefined` without one.
 */
function readOwnMark(link: Destination): CurrentMark | undefined {
  return matchDestination(link, { page: undefined, sectionId: undefined })?.mark
}

/**
 * Finds out which link of the navigation that is being set up is the current one.
 *
 * @param readSlot - Reads the links from the slot of the navigation.
 * @returns The link that leads most exactly to the place where someone is, if one does.
 */
export function useCurrentLink(
  readSlot: () => Destination[],
): ComputedRef<Destination | undefined> {
  const links = collectLinks(readSlot)
  const address = usePageAddress()
  const page = computed(() => readPage(address.value))
  const sectionIds = computed(() =>
    links.value.flatMap(({ to }) => (page.value && findSectionOnPage(to, page.value)) ?? []),
  )
  const sectionId = useReadSection(sectionIds)
  const place = computed(() => ({ page: page.value, sectionId: sectionId.value }))
  const closest = computed(() => findClosest(links.value, place.value))

  /**
   * Tells whether no other link leads more exactly to the place where someone is. Of two equal ones only
   * the first one counts, but which one that is shows only when all of them are known.
   *
   * @param link - Link of the navigation.
   * @returns Whether the link is the closest one, if it leads there at all.
   */
  function isClosest(link: Destination): boolean {
    if (links.value.includes(link)) return link === closest.value
    const rivals = closest.value ? [closest.value] : []
    return findClosest([link, ...rivals], place.value) === link
  }

  provide(MARK_FINDER, (link) =>
    isClosest(link) ? matchDestination(link, place.value)?.mark : undefined,
  )
  return closest
}

/**
 * Tells whether the group that is being set up holds the current link.
 *
 * @param readSlot - Reads the links from the slot of the group.
 * @returns Whether the group does.
 */
export function useHoldsCurrentLink(readSlot: () => Destination[]): ComputedRef<boolean> {
  const findMark = inject(MARK_FINDER, () => readOwnMark, true)
  const links = collectLinks(readSlot)
  return computed(() => links.value.some((link) => findMark(link) !== undefined))
}

/**
 * Finds the mark of the link that is being set up.
 *
 * @param readLink - Reads where the link leads.
 * @returns The mark, or `undefined` without one.
 */
export function useCurrentMark(readLink: () => Destination): ComputedRef<CurrentMark | undefined> {
  const findMark = inject(MARK_FINDER, () => readOwnMark, true)
  const link = computed(readLink)
  const remove = inject(LINK_REGISTER, undefined)?.(link)
  onBeforeUnmount(() => remove?.())
  return computed(() => findMark(link.value))
}
