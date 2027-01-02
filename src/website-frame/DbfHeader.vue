<script setup lang="ts">
/**
 * Header: the start of every page of a website, with its logo, its areas and, in a strip above them, what some people need
 * before anything else. It also holds the switch for light and dark mode and the button for more contrast.
 */
import { computed, useTemplateRef } from 'vue'
import AppearanceSwitches from '../colors/AppearanceSwitches.vue'
import { ALSO_IN_MENU } from '../navigation/also-in-menu.ts'
import DbfNavigation from '../navigation/DbfNavigation.vue'
import DbfNavigationList from '../navigation/DbfNavigationList.vue'
import EntriesAlsoInMenu from '../navigation/EntriesAlsoInMenu.vue'
import { warnWhen } from '../shared/developer-warnings.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { usePageAddress } from '../shared/page-address.ts'
import type { PictureVersions } from '../shared/picture.ts'
import { useSlotNodes } from '../shared/use-slot-nodes.ts'
import { isCallToPage } from './call-to-page.ts'
import HomeLink from './HomeLink.vue'

const {
  logo,
  name = 'Digitale Barrierefreiheit e.V.',
  menuTitle,
  hideColorSchemeSwitch = false,
} = defineProps<
  ElementAttributes & {
    /** Addresses of the logo, for light and for dark surfaces. */
    logo: PictureVersions
    /**
     * Name in the logo, for people who do not see it.
     *
     * @default 'Digitale Barrierefreiheit e.V.'
     */
    name?: string
    /**
     * Title under which the areas stand where there is little room, such as „Menü“. Without it they are always visible,
     * which only works with up to four.
     */
    menuTitle?: string
    /**
     * Whether the switch for light and dark mode is missing, on a website without dark mode.
     *
     * @default false
     */
    hideColorSchemeSwitch?: boolean
  }
>()

defineSlots<{
  /** Links to Leichte Sprache and Gebärdensprache. They always stay in the strip. */
  languages?(): unknown
  /** Links such as „Suche“. With a menu, they stand at its end where there is little room. */
  tools?(): unknown
  /** Links to the areas. The last entry may be an `<li>` with a call to action. */
  default(): unknown
}>()

/**
 * Number of entries that fit below a logo on a phone.
 */
const ENTRIES_WITHOUT_MENU = 4

/**
 * The header on the page.
 */
const header = useTemplateRef('header')

/**
 * Everything in the slot for the areas.
 */
const entries = useSlotNodes()

/**
 * Address of the open page.
 */
const address = usePageAddress()

/**
 * The entries without a call to action that would lead nowhere, because its page is open.
 */
const usefulEntries = computed(() =>
  entries.value.filter((entry) => !isCallToPage(entry, address.value)),
)

warnWhen(
  () =>
    header.value!.querySelectorAll('.header-areas > .navigation-list > li').length >
    ENTRIES_WITHOUT_MENU,
  'A header with more than four entries needs a `menuTitle`, because it has no room on a phone.',
)
</script>

<template>
  <header ref="header" class="header">
    <div class="header-content">
      <div class="header-strip">
        <DbfNavigation
          v-if="$slots.languages || $slots.tools"
          label="Sprachen und Suche"
          row
          secondary
        >
          <DbfNavigationList>
            <slot name="languages" />
            <EntriesAlsoInMenu v-if="menuTitle"><slot name="tools" /></EntriesAlsoInMenu>
            <slot v-else name="tools" />
          </DbfNavigationList>
        </DbfNavigation>
        <AppearanceSwitches
          place="strip"
          :hide-color-scheme-switch
          :class="menuTitle && ALSO_IN_MENU"
        />
      </div>
      <div class="header-bar">
        <HomeLink class="header-logo" :logo :name :width="200" :height="45" loads-dark-later />
        <DbfNavigation class="header-areas" label="Bereiche" :menu-title>
          <DbfNavigationList>
            <component :is="entry" v-for="entry in usefulEntries" :key="entry.key!" />
          </DbfNavigationList>
          <div v-if="menuTitle" class="header-menu-end">
            <DbfNavigationList v-if="$slots.tools"><slot name="tools" /></DbfNavigationList>
            <AppearanceSwitches place="menu" :hide-color-scheme-switch />
          </div>
        </DbfNavigation>
      </div>
    </div>
  </header>
</template>
