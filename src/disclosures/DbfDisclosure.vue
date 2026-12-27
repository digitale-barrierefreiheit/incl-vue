<script setup lang="ts">
/**
 * Disclosure: a title that opens an area with something that only some people need. Several of them
 * stand in an accordion.
 */
import { onMounted, watch } from 'vue'
import { warnWhen } from '../shared/developer-warnings.ts'
import { ignoreHeldEnter } from '../shared/held-key.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { readSectionId, usePageAddress } from '../shared/page-address.ts'
import UnfoldingArea from '../shared/UnfoldingArea.vue'
import { useAccordionSections } from './accordion-sections.ts'
import { DisclosureTitle } from './DisclosureTitle.ts'
import { holdTitle } from './title-place.ts'

const { title, id } = defineProps<
  ElementAttributes & {
    /** Title that opens the area. Required unless it stands in the slot `title`. */
    title?: string
    /** Id of the area, if a link shall lead to it. */
    id?: string
  }
>()

/**
 * Whether the area is open. It follows the browser, which opens the area for a search in the page.
 */
const open = defineModel<boolean>('open', { default: false })

const slots = defineSlots<{
  /** What the title opens. */
  default(): unknown
  /** Title that is more than text, such as one with a word in another language. */
  title?(): unknown
}>()

/**
 * What the disclosure has in common with the others of its accordion, if it stands in one.
 */
const accordion = useAccordionSections()

/**
 * Address of the page, which may lead to the area.
 */
const address = usePageAddress()

/**
 * Opens the area if the address leads to it. Browsers do so themselves, but not where an app changes
 * its pages without loading them anew.
 */
function openForLink(): void {
  if (id && readSectionId(address.value) === id) open.value = true
}

onMounted(() => watch(address, openForLink, { immediate: true }))

warnWhen(() => !title && !slots.title, 'A disclosure needs a `title`, as a prop or as a slot.')
</script>

<template>
  <UnfoldingArea v-model:open="open" class="disclosure" :name="accordion?.name.value">
    <summary
      class="disclosure-title"
      @click="accordion?.name.value && holdTitle($event)"
      @keydown="ignoreHeldEnter"
    >
      <DisclosureTitle :heading-level="accordion?.headingLevel.value">
        <slot name="title">{{ title }}</slot>
      </DisclosureTitle>
    </summary>
    <div :id class="disclosure-content"><slot /></div>
  </UnfoldingArea>
</template>
