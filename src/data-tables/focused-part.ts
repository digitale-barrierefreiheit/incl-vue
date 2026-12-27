/**
 * What has the focus in a data table. It has to be in view as a whole, although the heads and the actions of the table
 * cover the edges of the window.
 *
 * @module
 */
import { onBeforeUnmount, onMounted, type Ref } from 'vue'
import { bringIntoView } from '../shared/bring-into-view.ts'
import { isInWindow } from '../shared/visibility.ts'
import { measureCover } from './covered-edges.ts'

/**
 * What the keyboard reaches among the rows, and the link behind them, which gets its size only with the focus.
 */
const FOCUSED = ':is(thead, tbody) :focus-visible, .data-table-to-actions:focus'

/**
 * Scrolls back until the heads stand in their place again. At the end of the table, the last row pushes them out of the
 * window.
 *
 * @param heads - Heads of the table, one of which has the focus.
 * @param isNew - Whether it has just come there. Otherwise somebody may already read far below the table, and nothing
 *   scrolls once the heads are out of view.
 */
function showHeads(heads: HTMLElement, isNew: boolean): void {
  const place = parseFloat(getComputedStyle(heads).insetBlockStart)
  const { top, bottom } = heads.getBoundingClientRect()
  if (top < place && (isNew || bottom > 0)) {
    window.scrollBy({ top: top - place, behavior: 'instant' })
  }
}

/**
 * Shows what has the focus in the data table that is being set up whenever it moves there with the keyboard. A notice
 * shows together with its button.
 *
 * @param dataTable - Element of the data table.
 * @returns A function that does so again after the table has changed its size.
 */
export function useFocusedPart(dataTable: Readonly<Ref<HTMLElement | null>>): () => void {
  const end = new AbortController()
  let keptFocus: EventTarget | null = null

  /**
   * Shows what has the focus. If nothing of it is in the window yet, a slow browser may scroll there only later.
   *
   * @param isNew - Whether the focus has just come there.
   */
  function show(isNew: boolean): void {
    const focused = dataTable.value?.querySelector<HTMLElement>(FOCUSED)
    if (!focused) return
    const heads = focused.closest('thead')
    if (heads && measureCover(heads, 'insetBlockStart') > 0) showHeads(heads, isNew)
    else if (isInWindow(focused)) bringIntoView(focused.closest<HTMLElement>('.notice') ?? focused)
    else if (isNew) window.addEventListener('scroll', showNew, { once: true, signal: end.signal })
  }

  /**
   * Shows what has just got the focus.
   */
  function showNew(): void {
    show(true)
  }

  /**
   * Notes whether an element keeps the focus although people go to another window. The browser reports it once more when
   * they come back.
   *
   * @param event - Focus that leaves an element.
   */
  function noteKeptFocus({ target }: FocusEvent): void {
    keptFocus = target === document.activeElement ? target : null
  }

  /**
   * Shows a part that gets the focus, after the browser has scrolled itself, which some do a little later.
   *
   * @param event - Focus that comes to an element.
   */
  function followFocus({ target }: FocusEvent): void {
    if (target === keptFocus) return
    requestAnimationFrame(() => requestAnimationFrame(showNew))
  }

  onMounted(() => {
    const options = { signal: end.signal }
    dataTable.value!.addEventListener('focusout', noteKeptFocus, options)
    dataTable.value!.addEventListener('focusin', followFocus, options)
  })
  onBeforeUnmount(() => end.abort())

  return () => show(false)
}
