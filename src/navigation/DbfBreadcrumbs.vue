<script setup lang="ts">
/**
 * Breadcrumbs: the way from the home page down to the current page, on a website with at least three
 * levels. They stand below the header and before the content.
 */
import DbfLink from '../links/DbfLink.vue'
import { warnWhen } from '../shared/developer-warnings.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'

/**
 * Page above the current one.
 */
interface Step {
  /** Name of the page. */
  text: string
  /** Path of the page. */
  to: string
  /** Language of the name if it is not German, such as `en`. */
  lang?: string
}

const {
  steps,
  currentPage,
  label = 'Du bist hier',
} = defineProps<
  ElementAttributes & {
    /** Pages above the current one, from the home page on. */
    steps: Step[]
    /** Name of the current page. Required unless it stands in the slot `currentPage`. */
    currentPage?: string
    /**
     * Name of the breadcrumbs for screen readers.
     *
     * @default 'Du bist hier'
     */
    label?: string
  }
>()

const slots = defineSlots<{
  /** Name of the current page that is more than text, such as one in another language. */
  currentPage?(): unknown
}>()

warnWhen(
  () => !currentPage && !slots.currentPage,
  'Breadcrumbs need a `currentPage`, as a prop or as a slot.',
)
</script>

<template>
  <nav class="breadcrumbs" :aria-label="label">
    <ol class="breadcrumbs-list">
      <li v-for="step in steps" :key="step.to">
        <DbfLink :to="step.to" :lang="step.lang">{{ step.text }}</DbfLink>
      </li>
      <li>
        <span aria-current="page">
          <slot name="currentPage">{{ currentPage }}</slot>
        </span>
      </li>
    </ol>
  </nav>
</template>
