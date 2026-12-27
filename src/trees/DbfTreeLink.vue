<script setup lang="ts">
/**
 * Entry of a tree: a link, such as one to a file or to the page of a folder. It finds out itself whether it is the
 * current one, unless the app says so.
 */
import DestinationLink from '../links/DestinationLink.vue'
import type { LinkedFile } from '../links/linked-file.ts'
import { useCurrentMark } from '../shared/current-link.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { TrimmedWords } from '../shared/TrimmedWords.ts'
import { describeEntry } from './tree-entry.ts'

defineOptions({ inheritAttrs: false })

const {
  to,
  file,
  current = undefined,
  signInRequired = false,
} = defineProps<
  ElementAttributes & {
    /** Destination: a path or an address. */
    to: string
    /** Format and size of the file that the entry leads to. The entry shows them behind its words. */
    file?: LinkedFile
    /**
     * Whether the entry is the current one, such as the file that shows beside the tree. Without it, the entry of
     * the current page is that by itself.
     */
    current?: boolean
    /**
     * Whether the destination opens only after signing in. The entry then shows a lock.
     *
     * @default false
     */
    signInRequired?: boolean
  }
>()

defineSlots<{
  /** Words of the entry, which are clear without the titles of the branches around it. */
  default(): unknown
}>()

/**
 * Mark of the entry if it is the current one.
 */
const mark = useCurrentMark(() => describeEntry(to, current))
</script>

<template>
  <li>
    <DestinationLink
      class="tree-entry"
      :to
      :file
      :sign-in-required
      :aria-current="mark && 'true'"
      v-bind="$attrs"
    >
      <TrimmedWords><slot /></TrimmedWords>
    </DestinationLink>
  </li>
</template>
