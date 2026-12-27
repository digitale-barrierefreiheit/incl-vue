<script setup lang="ts">
/**
 * Menu: the title under which the entries of a navigation stand where there is little room. It is closed
 * when a page opens, and in a wide row the entries are always visible.
 */
import { useTemplateRef } from 'vue'
import { ignoreHeldEnter } from '../shared/held-key.ts'
import { FOLDING_MENU, useMenuRoom } from './menu-room.ts'
import { onNewPage } from './new-page.ts'

const { title } = defineProps<{
  /** Title of the menu, such as „Menü“. */
  title: string
}>()

defineSlots<{
  /** Lists and groups of the navigation. */
  default(): unknown
}>()

/**
 * The menu on the page.
 */
const menu = useTemplateRef<HTMLDetailsElement>('menu')

/**
 * Title of the menu on the page.
 */
const summary = useTemplateRef<HTMLElement>('summary')

useMenuRoom(summary)
onNewPage(() => {
  if (menu.value!.matches(FOLDING_MENU)) menu.value!.open = false
})
</script>

<template>
  <details ref="menu" class="navigation-menu">
    <summary ref="summary" class="navigation-menu-title" @keydown="ignoreHeldEnter">
      {{ title }}
    </summary>
    <slot />
  </details>
</template>
