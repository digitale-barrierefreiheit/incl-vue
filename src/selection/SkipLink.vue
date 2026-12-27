<script setup lang="ts">
/**
 * Link past the options of a box, at each of which the Tab key would stop. It shows as soon as it has the
 * focus.
 */
import { ownsHash, useRoutedApp } from '../shared/app-router.ts'
import { focusText } from '../shared/text-focus.ts'

const { endId, label } = defineProps<{
  /** Id of the last element of the list. */
  endId: string
  /** Words of the link. */
  label: string
}>()

/**
 * Whether the router of the app needs the part of an address behind the `#` for itself.
 */
const isHashOwned = ownsHash(useRoutedApp().$router)

/**
 * Leads past the options where the browser cannot, because the router would open a page of this name.
 *
 * @param event - Click on the link.
 */
function skip(event: MouseEvent): void {
  event.preventDefault()
  focusText(document.getElementById(endId)!)
}
</script>

<template>
  <a class="selection-list-skip" :href="`#${endId}`" @click="isHashOwned && skip($event)">
    {{ label }}
  </a>
</template>
