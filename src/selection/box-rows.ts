/**
 * Rows in the box of a selection list, as the browser has drawn them.
 *
 * @module
 */
import { onBeforeUnmount, onMounted, watch } from 'vue'

/**
 * Lists the rows that show. A search takes the others off the page.
 *
 * @param box - The box.
 * @returns The rows in their order.
 */
export function listShownRows(box: HTMLElement): HTMLElement[] {
  return ([...box.children] as HTMLElement[]).filter((row) => row.offsetHeight > 0)
}

/**
 * Measures where the first line of a name runs. A row with a name of one line is as high as a row has to be
 * at least.
 *
 * @param row - Row of the box.
 * @returns The distance in pixels from the top of all rows to the middle of the line.
 */
export function measureFirstLine(row: HTMLElement): number {
  return row.offsetTop + parseFloat(getComputedStyle(row).minBlockSize) / 2
}

/**
 * Hears of it whenever the rows of the box that is being set up may have got another size: with the window,
 * with a font that comes late, or when an area opens in which the list stands.
 *
 * @param getBox - Returns the box.
 * @param getOptions - Returns the options, each of which has a row.
 * @param measure - Called after every change.
 */
export function useRowSizes(
  getBox: () => HTMLElement,
  getOptions: () => unknown[],
  measure: () => void,
): void {
  /**
   * Watches the rows that stand in the box now.
   *
   * @param _options - The options.
   * @param _optionsBefore - Those that they have replaced.
   * @param onCleanup - Takes what to do before the next change.
   */
  function watchRows(
    _options: unknown,
    _optionsBefore: unknown,
    onCleanup: (stop: () => void) => void,
  ): void {
    const sizes = new ResizeObserver(measure)
    for (const row of getBox().children) sizes.observe(row)
    onCleanup(() => sizes.disconnect())
  }

  onMounted(() => {
    watch(getOptions, watchRows, { immediate: true, flush: 'post' })
    window.addEventListener('resize', measure)
  })
  onBeforeUnmount(() => window.removeEventListener('resize', measure))
}
