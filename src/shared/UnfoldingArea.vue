<script setup lang="ts">
/**
 * Area that unfolds below its title: a native `<details>`, whose model follows everything that opens
 * or closes it. The browser also does so by itself: before the scripts of the page have arrived, for a
 * link into the area or for a search in the page.
 */
import type { Directive } from 'vue'

const { name } = defineProps<{
  /** Name that several areas share, of which the browser then lets only one be open. */
  name?: string
}>()

/**
 * Whether the area is open.
 */
const open = defineModel<boolean>('open', { required: true })

defineSlots<{
  /** Title, a `<summary>`, and what it opens. */
  default(): unknown
}>()

/**
 * Whether the area was open before the scripts of the page arrived; `undefined` if they show it
 * themselves.
 */
let wasOpen: boolean | undefined

/**
 * Tells the model what the browser has done with the area before the scripts arrived. Vue would take
 * it back while it takes over the page.
 */
const vEarlyState: Directive<HTMLDetailsElement> = {
  created(area) {
    if (area.parentNode) wasOpen = area.open
  },
  mounted(area) {
    open.value = wasOpen ?? area.open
  },
}

/**
 * Tells the model that the area has opened or closed.
 *
 * @param event - Event of the area.
 */
function follow(event: Event): void {
  open.value = (event.currentTarget as HTMLDetailsElement).open
}
</script>

<template>
  <details v-early-state :name :open @toggle="follow"><slot /></details>
</template>
