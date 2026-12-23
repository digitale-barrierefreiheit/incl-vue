<script setup lang="ts">
/**
 * Menu: the title under which the entries of a navigation stand where there is little room. It is closed
 * when the page opens, and in a wide row the entries are always visible.
 */
import { useTemplateRef } from 'vue'
import { useMenuRoom } from './menu-room.ts'

const { title } = defineProps<{
  /** Title of the menu, such as „Menü“. */
  title: string
}>()

defineSlots<{
  /** Lists and groups of the navigation. */
  default(): unknown
}>()

/**
 * Title of the menu on the page.
 */
const summary = useTemplateRef<HTMLElement>('summary')

useMenuRoom(summary)
</script>

<template>
  <details class="navigation-menu">
    <summary ref="summary" class="navigation-menu-title">{{ title }}</summary>
    <slot />
  </details>
</template>
