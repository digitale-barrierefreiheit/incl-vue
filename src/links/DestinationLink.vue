<script setup lang="ts">
/**
 * Link that says before the click where it leads: to a page of the app, to a file, to another
 * website or into an area that people sign in to.
 */
import { computed, inject } from 'vue'
import { FileDetails } from './FileDetails.ts'
import { LINK_COMPONENT } from './link-component.ts'
import type { LinkedFile } from './linked-file.ts'
import PlainLink from './PlainLink.vue'
import { leadsToOtherWebsite } from './website.ts'

const {
  to,
  file,
  hreflang,
  signInRequired = false,
} = defineProps<{
  /** Path or address that the link leads to. */
  to: string
  /** File that the link leads to, if it leads to one. */
  file?: LinkedFile
  /** Language of the destination if it differs from that of the page. */
  hreflang?: string
  /**
   * Whether people sign in before they reach the destination.
   *
   * @default false
   */
  signInRequired?: boolean
}>()

defineSlots<{
  /** Words of the link. */
  default(): unknown
}>()

/**
 * Component with which the app renders its links.
 */
const LinkComponent = inject(LINK_COMPONENT, PlainLink)

/**
 * Whether the destination belongs to another website.
 */
const isExternal = computed(() => leadsToOtherWebsite(to))

/**
 * Classes that show the symbol of the destination.
 */
const classes = computed(() => ({
  'file-link': file !== undefined,
  'link-external': isExternal.value,
  'link-protected': signInRequired,
}))

/**
 * What the symbols mean, for people who do not see them.
 */
const symbolMeanings = computed(() =>
  [isExternal.value && 'externer Link', signInRequired && 'Anmeldung nötig']
    .filter(Boolean)
    .join(', '),
)
</script>

<template>
  <component :is="LinkComponent" :to :external="file !== undefined" :hreflang :class="classes">
    <slot />
    <FileDetails v-if="file" :file />
    <span v-if="symbolMeanings" class="visually-hidden">{{ ` (${symbolMeanings})` }}</span>
  </component>
</template>
