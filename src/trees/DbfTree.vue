<script setup lang="ts">
/**
 * Tree: entries on two or three levels, such as files in folders. A click on a title opens what lies below it, and a
 * second click closes it again, while the other titles stay in view.
 */
import { useCurrentLink } from '../shared/current-link.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { useSlotNodes } from '../shared/use-slot-nodes.ts'
import { provideExample } from './branch-opening.ts'
import DbfTreeBranch from './DbfTreeBranch.vue'
import { listEntries } from './entries-in-slot.ts'

const { triangles = false } = defineProps<
  ElementAttributes & {
    /**
     * Whether triangles stand before the titles instead of angles. Not recommended: everywhere else an angle shows
     * that something opens. The same for all trees of a website.
     *
     * @default false
     */
    triangles?: boolean
  }
>()

defineSlots<{
  /** Branches and entries on the first level. */
  default(): unknown
}>()

/**
 * Branches and entries of the tree.
 */
const content = useSlotNodes()

/**
 * Current entry of the tree, if it has one.
 */
const currentEntry = useCurrentLink(() => listEntries(content.value, DbfTreeBranch))

provideExample(currentEntry)
</script>

<template>
  <ul class="tree" :class="{ 'tree-with-triangles': triangles }" role="list">
    <slot />
  </ul>
</template>
