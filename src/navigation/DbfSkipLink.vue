<script setup lang="ts">
/**
 * Skip link: the first link of every page, which leads past the header and the navigation to the content.
 * It shows as soon as the Tab key reaches it.
 */
import { ownsHash, useRoutedApp } from '../shared/app-router.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { readSectionId } from '../shared/page-address.ts'
import { focusText } from '../shared/text-focus.ts'

const { to } = defineProps<
  ElementAttributes & {
    /** Section with the content, such as `#inhalt`. */
    to: string
  }
>()

defineSlots<{
  /** Other words than „Zum Inhalt springen“. */
  default?(): unknown
}>()

/**
 * Whether the router of the app needs the part of an address behind the `#` for itself.
 */
const isHashOwned = ownsHash(useRoutedApp().$router)

/**
 * Leads to the content where the browser cannot, because the router would open a page of this name.
 *
 * @param event - Click on the link.
 */
function skip(event: MouseEvent): void {
  event.preventDefault()
  const content = document.getElementById(readSectionId(to) ?? '')
  if (content) focusText(content)
}
</script>

<template>
  <a class="skip-link" :href="to" @click="isHashOwned && skip($event)">
    <slot>Zum Inhalt springen</slot>
  </a>
</template>
