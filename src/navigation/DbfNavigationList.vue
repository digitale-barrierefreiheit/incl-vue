<script setup lang="ts">
/**
 * List of links in a navigation, on request with a title above it.
 */
import { useId } from 'vue'
import type { ElementAttributes } from '../shared/native-attributes.ts'

defineOptions({ inheritAttrs: false })

const { title } = defineProps<
  ElementAttributes & {
    /** Title of the links, which screen readers read out as the name of the list. */
    title?: string
  }
>()

defineSlots<{
  /** Links of the list. The last entry may be an `<li>` with a call to action instead. */
  default(): unknown
}>()

/**
 * Id of the title, to which the list refers.
 */
const titleId = useId()
</script>

<template>
  <p v-if="title" :id="titleId" class="navigation-title">{{ title }}</p>
  <ul class="navigation-list" :aria-labelledby="title ? titleId : undefined" v-bind="$attrs">
    <slot />
  </ul>
</template>
