<script setup lang="ts">
/**
 * Group of links in a column, which people open and close with its title. The group with the current page
 * opens by itself. In a menu all others close when a new page opens, or the menu would get longer with every
 * page; beside the text they stay open, or the link would move that people have just clicked.
 */
import { computed, getCurrentInstance, onMounted, useTemplateRef, watch, type Ref } from 'vue'
import { useRoutedApp } from '../shared/app-router.ts'
import { useHoldsCurrentLink } from '../shared/current-link.ts'
import { warnWhen } from '../shared/developer-warnings.ts'
import { ignoreHeldEnter } from '../shared/held-key.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { hasProp } from '../shared/node-props.ts'
import UnfoldingArea from '../shared/UnfoldingArea.vue'
import { useSlotNodes } from '../shared/use-slot-nodes.ts'
import { listLinks } from './links-in-slot.ts'
import { FOLDING_MENU } from './menu-room.ts'
import { onNewPage } from './new-page.ts'

const { title } = defineProps<
  ElementAttributes & {
    /** Title that opens and closes the group. */
    title: string
  }
>()

/**
 * Whether the group is open. Without a model, the group with the current page opens by itself.
 */
const open: Ref<boolean | undefined> = defineModel<boolean>('open', {
  default: undefined as never,
})

defineSlots<{
  /** Links of the group. */
  default(): unknown
}>()

/**
 * Links of the group and whatever else stands among them.
 */
const content = useSlotNodes()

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

/**
 * Title of the group on the page.
 */
const summary = useTemplateRef<HTMLElement>('summary')

/**
 * App with the page that it shows.
 */
const app = useRoutedApp()

/**
 * Opens or closes the group, unless the app does that itself with a model.
 *
 * @param isOpenNow - Whether the group shall be open.
 */
function openByItself(isOpenNow: boolean): void {
  if (!hasProp(group.vnode, 'open')) open.value = isOpenNow
}

onMounted(() => {
  open.value ??= holdsCurrentLink.value
})
watch([holdsCurrentLink, () => app.$route?.path], ([holdsIt]) => {
  if (holdsIt) openByItself(true)
})
onNewPage(() => {
  if (summary.value!.closest(FOLDING_MENU)) openByItself(holdsCurrentLink.value)
})
warnWhen(
  () => summary.value!.matches('ul > details > summary'),
  'A group stands beside a list, not in it. Put it directly into the navigation.',
)
</script>

<template>
  <UnfoldingArea v-model:open="isOpen" class="navigation-group">
    <summary
      ref="summary"
      class="navigation-group-title"
      :aria-current="holdsCurrentLink || undefined"
      @keydown="ignoreHeldEnter"
    >
      {{ title }}
    </summary>
    <ul class="navigation-list">
      <slot />
    </ul>
  </UnfoldingArea>
</template>
