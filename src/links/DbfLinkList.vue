<script setup lang="ts">
/**
 * List of links that stand on their own. It makes every link large enough to hit and keeps it apart
 * from the next one.
 */
import type { ElementAttributes } from '../shared/native-attributes.ts'

defineProps<ElementAttributes>()

defineSlots<{
  /** One `<li>` per link, each with exactly one link. */
  default(): unknown
}>()
</script>

<template>
  <ul class="link-list">
    <slot />
  </ul>
</template>
