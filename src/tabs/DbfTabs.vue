<script setup lang="ts">
/**
 * Tabs: two to four sections of a page of which most people need only one, such as the same instructions for
 * different devices. Where the names of the sections have no room beside each other, they are links above all
 * sections.
 */
import { computed, toRef, useTemplateRef, type Ref } from 'vue'
import { warnWhen } from '../shared/developer-warnings.ts'
import type { SectionHeadingLevel } from '../shared/heading.ts'
import { listNamedParts } from '../shared/named-parts.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { useSlotNodes } from '../shared/use-slot-nodes.ts'
import { shareTabSections } from './tab-sections.ts'
import TabNames from './TabNames.vue'
import { useTabs } from './use-tabs.ts'

const { label, headingLevel } = defineProps<
  ElementAttributes & {
    /** What people choose, such as „Dein Gerät“. Screen readers read it out. */
    label: string
    /** Level of the headings in the sections, one below the heading above the Tabs. */
    headingLevel: SectionHeadingLevel
  }
>()

/**
 * Id of the open section, also before anyone has chosen one. Leave it empty at first, because a section that
 * an app names there shows only after the scripts have arrived. Where all sections stand below one another, it
 * keeps the last one that was open.
 */
const selected: Ref<string | undefined> = defineModel<string>({ default: undefined as never })

defineSlots<{
  /** Two to four sections. */
  default(): unknown
}>()

/**
 * Smallest number of sections.
 */
const FEWEST_SECTIONS = 2

/**
 * Largest number of sections.
 */
const MOST_SECTIONS = 4

/**
 * The Tabs on the page.
 */
const frame = useTemplateRef<HTMLElement>('frame')

/**
 * What stands in the Tabs.
 */
const content = useSlotNodes()

/**
 * The sections with their names.
 */
const sections = computed(() => listNamedParts(content.value))

/**
 * Ids of the sections.
 */
const sectionIds = computed(() => sections.value.map(({ id }) => id))

/**
 * What the Tabs show, and what they do.
 */
const { areTabs, hasScript, openId, stateOf, choose, reveal, look } = useTabs(
  frame,
  sectionIds,
  selected,
)

shareTabSections({ headingLevel: toRef(() => headingLevel), stateOf, reveal })

warnWhen(
  () => sectionIds.value.length < FEWEST_SECTIONS || sectionIds.value.length > MOST_SECTIONS,
  'Tabs have two to four sections. Use an accordion for more of them.',
)
warnWhen(
  () => new Set(sectionIds.value).size < sectionIds.value.length,
  'Every section of Tabs needs an `id` of its own.',
)
</script>

<template>
  <div ref="frame" class="tabs" :data-has-script="hasScript ? '' : undefined" @focusin="look">
    <TabNames :label :sections :are-tabs :open-id @choose="choose" />
    <slot />
  </div>
</template>
