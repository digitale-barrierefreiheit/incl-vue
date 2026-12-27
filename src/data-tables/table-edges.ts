/**
 * Heads and actions of a data table that stay in view while its rows scroll. The styles have to know for that whether the
 * table fits into its region, because one that scrolls holds the heads, and how high the actions are.
 *
 * @module
 */
import { onBeforeUnmount, onMounted, onUnmounted, onUpdated, type Ref } from 'vue'
import { keepEdgesFree } from './covered-edges.ts'
import { useFocusedPart } from './focused-part.ts'
import { isInScrolledPart } from './scrolled-part.ts'

/**
 * Actions of a data table.
 */
const ACTIONS = '.data-table-actions'

/**
 * Parts of a data table whose sizes matter.
 */
const MEASURED_PARTS = `.table-scroll, .data-table-records, ${ACTIONS}`

/**
 * Measures how high the actions are without the room of their message. Otherwise they could leave the window as soon as
 * one appears.
 *
 * @param actions - Element around the actions.
 * @returns The height in pixels.
 */
function measureWithoutMessage(actions: HTMLElement): number {
  const { offsetHeight: messageHeight } = actions.querySelector<HTMLElement>('[aria-live]')!
  const gap = parseFloat(getComputedStyle(actions).rowGap)
  return messageHeight > 0 ? actions.offsetHeight - messageHeight - gap : actions.offsetHeight
}

/**
 * Tells the styles of a data table what they have to know. Where only a part of the page scrolls, heads and actions
 * scroll with the rows, because nobody could keep the edges of that part free.
 *
 * @param dataTable - Element of the data table.
 */
function measure(dataTable: HTMLElement): void {
  const staysInView = !isInScrolledPart(dataTable)
  const region = dataTable.querySelector('.table-scroll')
  const fits = region !== null && region.scrollWidth <= region.clientWidth + 1
  region?.toggleAttribute('data-fits', staysInView && fits)
  const actions = dataTable.querySelector<HTMLElement>(ACTIONS)
  const height = actions && staysInView ? `${measureWithoutMessage(actions)}px` : ''
  dataTable.style.setProperty('--dbf-data-table-bar', height)
  dataTable.style.setProperty(
    '--dbf-data-table-bar-now',
    actions ? `${actions.offsetHeight}px` : '',
  )
}

/**
 * Lets heads and actions of the data table that is being set up stay in view, without covering what has the focus.
 *
 * @param dataTable - Element of the data table.
 */
export function useTableEdges(dataTable: Readonly<Ref<HTMLElement | null>>): void {
  const showFocusedPart = useFocusedPart(dataTable)
  const end = new AbortController()
  let measuredParts: Element[] = []
  let sizes: ResizeObserver | undefined

  /**
   * Measures the table anew, and frees the edges of the window from what covers them now.
   */
  function measureAnew(): void {
    measure(dataTable.value!)
    keepEdgesFree()
  }

  /**
   * Answers a new size. If only the actions get higher or lower, nothing scrolls: people may just do so themselves.
   *
   * @param changes - Parts with a new size.
   */
  function followSizes(changes: ResizeObserverEntry[]): void {
    measureAnew()
    if (changes.some(({ target }) => !target.matches(ACTIONS))) showFocusedPart()
  }

  /**
   * Watches the parts that the table has now. They come and go, for example when no record fits the filters.
   */
  function watchParts(): void {
    const parts = [...dataTable.value!.querySelectorAll(MEASURED_PARTS)]
    measuredParts.filter((part) => !parts.includes(part)).forEach((part) => sizes!.unobserve(part))
    parts.filter((part) => !measuredParts.includes(part)).forEach((part) => sizes!.observe(part))
    if (parts.length < measuredParts.length) measureAnew()
    measuredParts = parts
  }

  onMounted(() => {
    sizes = new ResizeObserver(followSizes)
    window.addEventListener('resize', measureAnew, { signal: end.signal })
    watchParts()
    measureAnew()
  })
  onUpdated(watchParts)
  onBeforeUnmount(() => {
    end.abort()
    sizes?.disconnect()
  })
  onUnmounted(keepEdgesFree)
}
