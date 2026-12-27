/**
 * Items of a carousel that people see at the moment. They change with every step, when people move the list by hand, and
 * when it gets another width or other items. The rules are those of the script that the manual shows for websites
 * without Vue.
 *
 * @module
 */
import {
  computed,
  onMounted,
  shallowReadonly,
  shallowRef,
  type ComputedRef,
  type Ref,
  type ShallowRef,
} from 'vue'
import { countInView, findNearest, measurePlace } from './item-places.ts'
import { useListChanges } from './list-changes.ts'
import { useListRest } from './list-rest.ts'

/**
 * Time in milliseconds without any movement after which the list has come to rest.
 */
const REST = 200

/**
 * Time in milliseconds after which the list has come to rest if a step has moved nothing.
 */
const LONGEST_REST = 1000

/**
 * What people see of the items.
 */
export interface ItemsInView {
  /** The items on the page, or `undefined` before the scripts have arrived. */
  items: Readonly<Ref<HTMLElement[] | undefined>>
  /** Number of all items. */
  total: ComputedRef<number>
  /** Position of the first item in view, from 0 on. After a step it is already the one to which the list glides. */
  front: Readonly<Ref<number>>
  /** Number of items in view: one picture, or all cards that have room beside each other. */
  inView: Readonly<Ref<number>>
  /** Position of the last item that can stand in front. */
  last: ComputedRef<number>
  /** Brings an item to the front. */
  bringToFront: (position: number, behavior: ScrollBehavior) => void
  /** Follows people who move the list by hand. */
  follow: () => void
}

/**
 * Follows what people see of the list in the carousel that is being set up.
 *
 * @param list - List of the carousel.
 * @param countItems - Counts the items before they stand on the page.
 * @returns What people see, and how to change it.
 */
export function useItemsInView(
  list: Readonly<ShallowRef<HTMLElement | null>>,
  countItems: () => number,
): ItemsInView {
  const items = shallowRef<HTMLElement[]>()
  const [front, inView] = [shallowRef(0), shallowRef(1)]
  const total = computed(() => items.value?.length ?? countItems())
  const last = computed(() => Math.max(total.value - inView.value, 0))
  let width = 0
  let isGliding = false
  const awaitRest = useListRest(settle)

  /**
   * Notes which item stands in front, unless the list has got another width just now. The browser moves it by itself
   * then.
   */
  function noteFront(): void {
    if (list.value!.clientWidth !== width) return
    front.value = Math.min(findNearest(list.value!, items.value!), last.value)
  }

  /**
   * Notes where the list has come to rest. People may have moved it by hand while it was gliding.
   */
  function settle(): void {
    isGliding = false
    noteFront()
  }

  /**
   * Follows people who move the list by hand, but not the list itself while it glides to an item.
   */
  function follow(): void {
    if (!isGliding) noteFront()
    awaitRest(REST)
  }

  /**
   * Brings an item to the front.
   *
   * @param position - Position of the item.
   * @param behavior - Whether the list glides there.
   */
  function bringToFront(position: number, behavior: ScrollBehavior): void {
    front.value = position
    isGliding = true
    list.value!.scrollTo({ left: measurePlace(items.value!, position), behavior })
    awaitRest(LONGEST_REST)
  }

  /**
   * Finds the card in view that has the focus.
   *
   * @returns Position of the card, or -1 if the focus is somewhere else.
   */
  function findFocused(): number {
    const position = items.value!.findIndex((item) => item.contains(document.activeElement))
    return position >= front.value && position < front.value + inView.value ? position : -1
  }

  /**
   * Notes the width of the list, and how many items have room in it.
   */
  function noteWidth(): void {
    width = list.value!.clientWidth
    if (width > 0) inView.value = countInView(list.value!, items.value!)
  }

  /**
   * Keeps the first item in front after the width of the list has changed, and a card with the focus in view. While
   * nobody sees the list, such as in a closed section of Tabs, it has no width, and everything stays as it is.
   */
  function adaptToWidth(): void {
    if (list.value!.clientWidth === 0) return
    const focused = findFocused()
    noteWidth()
    front.value = Math.min(Math.max(front.value, focused - inView.value + 1), last.value)
    const left = measurePlace(items.value!, front.value)
    list.value!.scrollTo({ left, behavior: 'instant' })
  }

  /**
   * Keeps the same item in front after the app has added or removed others.
   */
  function adaptToItems(): void {
    const itemInFront = items.value![front.value]
    items.value = listItems()
    const position = items.value.indexOf(itemInFront!)
    if (position >= 0) front.value = position
    adaptToWidth()
  }

  /**
   * Lists the items on the page.
   *
   * @returns The items in their order.
   */
  function listItems(): HTMLElement[] {
    return [...list.value!.children] as HTMLElement[]
  }

  onMounted(() => {
    items.value = listItems()
    noteWidth()
    noteFront()
  })
  useListChanges(list, adaptToWidth, adaptToItems)

  return {
    items: shallowReadonly(items),
    total,
    front: shallowReadonly(front),
    inView: shallowReadonly(inView),
    last,
    bringToFront,
    follow,
  }
}
