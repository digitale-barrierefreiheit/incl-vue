/**
 * What every navigation does, on a website and in an app.
 *
 * @module
 */
import { computed, type Ref } from 'vue'
import { useRoutedApp } from '../shared/app-router.ts'
import { useCurrentLink } from '../shared/current-link.ts'
import type { Destination } from '../shared/destination.ts'
import { findColumn, useColumn } from './column.ts'
import { useEntryInView } from './entry-in-view.ts'
import { useHeldTitles } from './held-title.ts'
import { usePageChanges } from './page-changes.ts'
import { useSingleClicks } from './single-clicks.ts'

/**
 * Lets the navigation that is being set up mark the link to the place where someone is, keep its entries in view and its
 * titles in their place, and go on well when people open another page of the app.
 *
 * @param navigation - The `<nav>` on the page.
 * @param readLinks - Reads the links from the slot of the navigation, until all of them stand on the page.
 */
export function useNavigation(
  navigation: Readonly<Ref<HTMLElement | null>>,
  readLinks: () => Destination[],
): void {
  const app = useRoutedApp()
  const column = computed(() => navigation.value && findColumn(navigation.value))
  const currentLink = useCurrentLink(readLinks)
  const isBesideText = useColumn(column)
  useHeldTitles(column)
  useSingleClicks(column, isBesideText)
  useEntryInView(column, isBesideText, [currentLink, () => app.$route?.path])
  usePageChanges()
}
