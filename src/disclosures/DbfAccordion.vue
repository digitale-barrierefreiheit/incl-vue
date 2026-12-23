<script setup lang="ts">
/**
 * Accordion: several disclosures one below the other, whose titles are headings, such as frequent
 * questions. At most one area is open, unless the app allows several.
 */
import { computed, useId } from 'vue'
import type { SectionHeadingLevel } from '../shared/heading.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { shareAccordionSections } from './accordion-sections.ts'

const {
  headingLevel,
  multiple = false,
  iconsAtEnd = false,
} = defineProps<
  ElementAttributes & {
    /** Level of the headings in the titles, one below the heading above the accordion. */
    headingLevel: SectionHeadingLevel
    /**
     * Whether several areas may be open at the same time.
     *
     * @default false
     */
    multiple?: boolean
    /**
     * Whether the symbols stand at the end of the rows instead of right behind the titles. The same for
     * all accordions of a website.
     *
     * @default false
     */
    iconsAtEnd?: boolean
  }
>()

defineSlots<{
  /** Two or more disclosures. */
  default(): unknown
}>()

/**
 * Name that no other accordion of the page has.
 */
const name = useId()

shareAccordionSections({
  headingLevel: computed(() => headingLevel),
  name: computed(() => (multiple ? undefined : name)),
})
</script>

<template>
  <div class="accordion" :class="{ 'accordion-icons-at-end': iconsAtEnd }"><slot /></div>
</template>
