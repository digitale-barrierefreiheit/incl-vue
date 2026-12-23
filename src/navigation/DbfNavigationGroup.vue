<script setup lang="ts">
/**
 * Group of links in a column, which people open and close with its title. The group with the current page
 * opens by itself, and none closes by itself.
 */
import { computed, getCurrentInstance, onMounted, watch } from 'vue'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { hasProp } from '../shared/node-props.ts'
import UnfoldingArea from '../shared/UnfoldingArea.vue'
import { useSlotNodes } from '../shared/use-slot-nodes.ts'
import { listLinks } from './links-in-slot.ts'
import { useHoldsCurrentLink } from './navigation-links.ts'

const { title } = defineProps<
  ElementAttributes & {
    /** Title that opens and closes the group. */
    title: string
  }
>()

/**
 * Whether the group is open. Without a model, the group with the current page opens by itself.
 */
const open = defineModel<boolean | undefined>('open', { default: undefined })

const slots = defineSlots<{
  /** Links of the group. */
  default(): unknown
}>()

/**
 * Links of the group and whatever else stands among them.
 */
const content = useSlotNodes(() => slots.default)

/**
 * Whether the current page belongs to the group.
 */
const holdsCurrentLink = useHoldsCurrentLink(() => listLinks(content.value))

/**
 * Whether the group is open now. Nobody has decided that before the page opens for the first time.
 */
const isOpen = computed({
  get: () => open.value ?? holdsCurrentLink.value,
  set: (isOpenNow) => {
    open.value = isOpenNow
  },
})

/**
 * The group as the app writes it.
 */
const group = getCurrentInstance()!

onMounted(() => {
  open.value ??= holdsCurrentLink.value
})
watch(holdsCurrentLink, (holdsIt) => {
  if (holdsIt && !hasProp(group.vnode, 'open')) open.value = true
})
</script>

<template>
  <UnfoldingArea v-model:open="isOpen" class="navigation-group">
    <summary class="navigation-group-title" :aria-current="holdsCurrentLink || undefined">
      {{ title }}
    </summary>
    <ul class="navigation-list">
      <slot />
    </ul>
  </UnfoldingArea>
</template>
