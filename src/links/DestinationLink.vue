<script setup lang="ts">
/**
 * Link that says before the click where it leads: to a page of the app, to a file, to another
 * website or into an area that people sign in to.
 */
import { computed, inject } from 'vue'
import { ownsHash, useRoutedApp } from '../shared/app-router.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'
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
} = defineProps<
  ElementAttributes & {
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
  }
>()

defineSlots<{
  /** Words of the link. */
  default(): unknown
}>()

/**
 * Takes away the mark that the router of an app gives every link to the open page. Only links of a navigation carry one,
 * and they say so themselves.
 */
const UNMARKED = { 'aria-current': undefined }

/**
 * Component with which the app renders its links.
 */
const LinkComponent = inject(LINK_COMPONENT, PlainLink)

/**
 * Whether the router of the app needs the part of an address behind the `#` for itself.
 */
const isHashOwned = ownsHash(useRoutedApp().$router)

/**
 * Whether the browser opens the destination, and not the app: a file, or a section of the same page.
 * Only the browser then also moves the place from which the Tab key goes on, and opens a closed area
 * around the section.
 */
const opensInBrowser = computed(() => file !== undefined || (to.startsWith('#') && !isHashOwned))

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
  <component
    :is="LinkComponent"
    :to
    :external="opensInBrowser"
    :hreflang
    :class="classes"
    v-bind="UNMARKED"
  >
    <slot />
    <FileDetails v-if="file" :file />
    <span v-if="symbolMeanings" class="visually-hidden">{{ ` (${symbolMeanings})` }}</span>
  </component>
</template>
