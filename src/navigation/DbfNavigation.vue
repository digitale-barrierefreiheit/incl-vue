<script setup lang="ts">
/**
 * Navigation: a structured list of links to the areas of a website, to the pages of an area or to the
 * sections of a page. It marks where someone is.
 */
import { useTemplateRef } from 'vue'
import { useRoutedApp } from '../shared/app-router.ts'
import { useCurrentLink } from '../shared/current-link.ts'
import { warnWhen } from '../shared/developer-warnings.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { useSlotNodes } from '../shared/use-slot-nodes.ts'
import { useColumn } from './column.ts'
import DbfNavigationGroup from './DbfNavigationGroup.vue'
import DbfNavigationList from './DbfNavigationList.vue'
import { showFocusedEntry, useEntryInView } from './entry-in-view.ts'
import { useHeldTitles } from './held-title.ts'
import { listLinks } from './links-in-slot.ts'
import NavigationMenu from './NavigationMenu.vue'
import { usePageChanges } from './page-changes.ts'
import { useSingleClicks } from './single-clicks.ts'

const {
  label,
  row = false,
  secondary = false,
  menuTitle,
} = defineProps<
  ElementAttributes & {
    /** Name of the navigation for screen readers, without the word „Navigation“. */
    label: string
    /**
     * Whether the entries stand side by side, as in a header or a footer.
     *
     * @default false
     */
    row?: boolean
    /**
     * Whether the text is small, as in a column beside a text and in a footer.
     *
     * @default false
     */
    secondary?: boolean
    /**
     * Title under which the entries stand where there is little room, such as „Menü“. Without it, they are
     * always visible.
     */
    menuTitle?: string
  }
>()

defineSlots<{
  /** Lists and groups of links. */
  default(): unknown
}>()

/**
 * Number of entries that fit into a row on a phone.
 */
const ENTRIES_WITHOUT_MENU = 4

/**
 * The navigation on the page.
 */
const navigation = useTemplateRef<HTMLElement>('navigation')

/**
 * Lists and groups of the navigation.
 */
const content = useSlotNodes()

/**
 * App with the page that it shows.
 */
const app = useRoutedApp()

/**
 * Link that leads most exactly to the place where someone is.
 */
const currentLink = useCurrentLink(() =>
  listLinks(content.value, [DbfNavigationList, DbfNavigationGroup]),
)

/**
 * Whether the navigation stands beside the text as a column that sticks to the window.
 */
const isBesideText = useColumn(navigation)

useHeldTitles(navigation)
useSingleClicks(navigation, isBesideText)
useEntryInView(navigation, isBesideText, [currentLink, () => app.$route?.path])
usePageChanges()

/**
 * Counts what stands in the navigation.
 *
 * @param selector - Selector of the elements.
 * @returns The number of elements on the page.
 */
function count(selector: string): number {
  return navigation.value?.querySelectorAll(selector).length ?? 0
}

warnWhen(
  () => row && count('.navigation-group') > 0,
  'A group cannot stand in a row, because it would cover the page. Use a column instead.',
)
warnWhen(
  () => row && !secondary && !menuTitle && count('.navigation-list > li') > ENTRIES_WITHOUT_MENU,
  'A row with more than four entries needs a `menuTitle`, because it has no room on a phone.',
)
</script>

<template>
  <nav
    ref="navigation"
    class="navigation"
    :class="{ 'navigation-row': row, 'navigation-secondary': secondary }"
    :aria-label="label"
    :tabindex="isBesideText ? -1 : undefined"
    @focusin="showFocusedEntry"
  >
    <NavigationMenu v-if="menuTitle" :title="menuTitle"><slot /></NavigationMenu>
    <slot v-else />
  </nav>
</template>
