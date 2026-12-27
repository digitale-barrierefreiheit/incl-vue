<script setup lang="ts">
/**
 * Branch of a tree: a title with everything that it opens, also other branches. The title only opens and closes; if a
 * folder has a page of its own, this is the first entry of its branch.
 */
import { getCurrentInstance, onMounted, watch, type Ref } from 'vue'
import { useHoldsCurrentLink } from '../shared/current-link.ts'
import { warnWhen } from '../shared/developer-warnings.ts'
import { ignoreHeldEnter } from '../shared/held-key.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { readSectionId, usePageAddress } from '../shared/page-address.ts'
import UnfoldingArea from '../shared/UnfoldingArea.vue'
import { useSlotNodes } from '../shared/use-slot-nodes.ts'
import { useBranchPlace } from './branch-nesting.ts'
import { useBranchOpening } from './branch-opening.ts'
import { listEntries } from './entries-in-slot.ts'

defineOptions({ inheritAttrs: false })

const { title, id } = defineProps<
  ElementAttributes & {
    /** Title that opens and closes the branch. It names what lies below it in a few words. */
    title: string
    /** Id of the list in the branch, if a link shall lead to it. */
    id?: string
  }
>()

/**
 * Whether the branch is open. Without a model, the branches around the current entry open by themselves, and if there
 * is none, the first branch.
 */
const open: Ref<boolean | undefined> = defineModel<boolean>('open', {
  default: undefined as never,
})

defineSlots<{
  /** Entries and branches one level below. */
  default(): unknown
}>()

/**
 * Number of levels that a tree may have. With every further one it takes longer to find something.
 */
const LEVELS = 3

/**
 * Component of every branch, also of those inside this one.
 */
const { type: branchComponent } = getCurrentInstance()!

/**
 * Entries and branches in the branch.
 */
const content = useSlotNodes()

/**
 * Whether the current entry lies in the branch.
 */
const holdsCurrentEntry = useHoldsCurrentLink(() => listEntries(content.value, branchComponent))

/**
 * Whether the branch is open now.
 */
const isOpen = useBranchOpening(open, holdsCurrentEntry)

/**
 * Place of the branch among the others.
 */
const { level, reveal } = useBranchPlace(open)

/**
 * Address of the page, which may lead into the branch.
 */
const address = usePageAddress()

/**
 * Opens the branch if the address leads into it. Browsers do so themselves, but not where an app changes its pages
 * without loading them anew.
 */
function openForLink(): void {
  if (id && readSectionId(address.value) === id) reveal()
}

onMounted(() => watch(address, openForLink, { immediate: true }))

warnWhen(
  () => level === LEVELS,
  'A tree has three levels at most, but this branch opens a fourth one. Give its folder a page of its own.',
)
</script>

<template>
  <li>
    <UnfoldingArea v-model:open="isOpen" class="tree-branch" v-bind="$attrs">
      <summary
        class="tree-title"
        :aria-current="holdsCurrentEntry || undefined"
        @keydown="ignoreHeldEnter"
      >
        {{ title }}
      </summary>
      <ul :id class="tree-list" role="list">
        <slot />
      </ul>
    </UnfoldingArea>
  </li>
</template>
