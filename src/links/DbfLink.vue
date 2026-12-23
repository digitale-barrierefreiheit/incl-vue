<script setup lang="ts">
/**
 * Link in a text or on its own. It leads to a page of the app, a file or another website and says
 * so before the click. Every link opens in the same tab.
 */
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { TrimmedWords } from '../shared/TrimmedWords.ts'
import DestinationLink from './DestinationLink.vue'
import { vFollowingText } from './following-text.ts'
import type { LinkedFile } from './linked-file.ts'

const {
  to,
  file,
  hreflang,
  signInRequired = false,
} = defineProps<
  ElementAttributes & {
    /** Destination: a path, an address, `mailto:` or `tel:`. */
    to: string
    /** Format and size of the file that the link leads to. The link shows them behind its words. */
    file?: LinkedFile
    /** Language of the destination if it differs from that of the page, such as `en`. */
    hreflang?: string
    /**
     * Whether the destination opens only after signing in. The link then shows a lock.
     *
     * @default false
     */
    signInRequired?: boolean
  }
>()

defineSlots<{
  /** Words of the link. */
  default(): unknown
}>()
</script>

<template>
  <DestinationLink v-following-text :to :file :hreflang :sign-in-required>
    <TrimmedWords><slot /></TrimmedWords>
  </DestinationLink>
</template>
