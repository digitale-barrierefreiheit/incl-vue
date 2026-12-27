<script setup lang="ts">
/**
 * Call to action: a link that looks like a button, for the most important way to go on from here. It
 * always leads somewhere, so it is never unavailable; an action on the same page is a button.
 */
import { computed } from 'vue'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { TrimmedWords } from '../shared/TrimmedWords.ts'
import DestinationLink from './DestinationLink.vue'
import type { LinkedFile } from './linked-file.ts'

const {
  to,
  file,
  direction = 'forward',
  signInRequired = false,
  iconAtEnd = false,
} = defineProps<
  ElementAttributes & {
    /** Destination: a path, an address, `mailto:` or `tel:`. */
    to: string
    /**
     * Format and size of the file that the call leads to. The call shows them behind its words. Only
     * for the direction `forward`.
     */
    file?: LinkedFile
    /**
     * Whether the call leads on or back. Its arrow points the same way.
     *
     * @default 'forward'
     */
    direction?: 'forward' | 'backward'
    /**
     * Whether the destination opens only after signing in. The call then shows a lock.
     *
     * @default false
     */
    signInRequired?: boolean
    /**
     * Whether the symbol stays at the end of the call where there is little room, instead of behind the last
     * word. Only without a word that is long: such a word would break earlier.
     *
     * @default false
     */
    iconAtEnd?: boolean
  }
>()

defineSlots<{
  /** Words of the call. */
  default(): unknown
}>()

/**
 * Classes of the call, its direction and the place of its symbol.
 */
const classes = computed(() => [
  'call-to-action',
  { 'button-backward': direction === 'backward', 'call-to-action-icon-at-end': iconAtEnd },
])
</script>

<template>
  <DestinationLink :to :file :sign-in-required :class="classes">
    <span>
      <TrimmedWords><slot /></TrimmedWords>
    </span>
  </DestinationLink>
</template>
