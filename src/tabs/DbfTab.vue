<script setup lang="ts">
/**
 * Section of Tabs: a heading that is clear without the name of the section, and what stands below it.
 */
import { computed } from 'vue'
import { deriveNameId } from '../shared/named-parts.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { useTabSections, type SectionState } from './tab-sections.ts'

const { id, title } = defineProps<
  ElementAttributes & {
    /** Id of the section. A link that ends with it leads right to the section. */
    id: string
    /** Name of the section on its tab: one or two words. */
    label: string
    /** Heading of the section. */
    title: string
  }
>()

defineSlots<{
  /** Content of the section below its heading. */
  default(): unknown
}>()

/**
 * What a section says about itself, by its state. Only the open one has a role and takes the focus. The search
 * of the browser also finds words in the others.
 */
const ATTRIBUTES: Record<
  SectionState,
  {
    /** Role for screen readers. */
    role?: 'tabpanel' | 'group'
    /** Whether the Tab key stops at the section, or only a script moves the focus there. */
    tabindex?: 0 | -1
    /** Whether the section is closed. */
    hidden?: 'until-found'
  }
> = {
  open: { role: 'tabpanel', tabindex: 0 },
  closed: { hidden: 'until-found' },
  text: {},
  group: { role: 'group', tabindex: -1 },
}

/**
 * What the section has in common with the others.
 */
const { headingLevel, stateOf, reveal } = useTabSections()

/**
 * What the section says about itself now.
 */
const attributes = computed(() => ATTRIBUTES[stateOf(id)])
</script>

<template>
  <section
    :id
    class="tab-panel"
    :role="attributes.role"
    :aria-labelledby="attributes.role && deriveNameId(id)"
    :tabindex="attributes.tabindex"
    :hidden.attr="attributes.hidden"
    @beforematch.self="reveal(id)"
  >
    <component :is="`h${headingLevel}`">{{ title }}</component>
    <slot />
  </section>
</template>
