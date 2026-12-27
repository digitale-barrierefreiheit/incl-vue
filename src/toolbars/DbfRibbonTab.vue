<script setup lang="ts">
/**
 * Toolbar of a ribbon, which its tab opens. Nobody reaches the buttons of a closed one, neither with the keyboard nor
 * with a screen reader.
 */
import { deriveNameId } from '../shared/named-parts.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { useRibbonToolbars } from './ribbon-toolbars.ts'

const { id } = defineProps<
  ElementAttributes & {
    /** Id of the toolbar, the only one of its kind on the page. The model of the ribbon names the open one with it. */
    id: string
    /** Name of the tab: a single word. The first one is always called „Start“. */
    label: string
  }
>()

defineSlots<{
  /** Two to four groups of buttons, and at last a segmented button if the toolbar needs one. */
  default(): unknown
}>()

/**
 * What the toolbar has in common with the others.
 */
const { openId, look } = useRibbonToolbars()
</script>

<template>
  <div
    :id
    class="toolbar"
    :class="{ 'toolbar-in-blocks': look() === 'in-blocks' }"
    role="tabpanel"
    :aria-labelledby="deriveNameId(id)"
    :inert="id !== openId"
  >
    <slot />
  </div>
</template>
