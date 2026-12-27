/**
 * Clicks on a link in a column beside the text. The column stands lower at the start of a page than further down.
 * So as soon as a link opens a page or leads to a section, another one may lie under the pointer, and the second
 * click of a double click would follow that.
 *
 * @module
 */
import type { ShallowRef } from 'vue'
import { useClicksWithin } from '../shared/clicks-within.ts'
import { DOUBLE_CLICK_TIME, ignoreClicks, isByPointer } from '../shared/second-press.ts'
import { onNewPage } from './new-page.ts'

/**
 * Lets a double click on a link count once as long as the navigation that is being set up stands beside the text,
 * also if the second click comes when the new page has just opened.
 *
 * @param navigation - The navigation.
 * @param isBesideText - Whether it stands beside the text.
 */
export function useSingleClicks(
  navigation: Readonly<ShallowRef<HTMLElement | null>>,
  isBesideText: Readonly<ShallowRef<boolean>>,
): void {
  onNewPage(() => {
    if (isBesideText.value && navigation.value!.matches(':hover')) ignoreClicks(DOUBLE_CLICK_TIME)
  })
  useClicksWithin(
    () => navigation.value!,
    (click) => {
      const isOnLink = click.target instanceof Element && click.target.closest('a') !== null
      if (isOnLink && isBesideText.value && isByPointer(click)) ignoreClicks(DOUBLE_CLICK_TIME)
    },
  )
}
