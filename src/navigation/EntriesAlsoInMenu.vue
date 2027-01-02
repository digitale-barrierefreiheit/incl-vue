<script setup lang="ts">
/**
 * Entries above the menu of a header that stand at its end, too. Where there is little room, they stand only there.
 */
import { repeatInMenu } from './also-in-menu.ts'

defineSlots<{
  /** The entries. */
  default(): unknown
}>()

repeatInMenu()
</script>

<template>
  <slot />
</template>
