<script setup lang="ts">
/**
 * Description list: names with their values, such as the place, the costs and the deadline of an event. Whoever looks
 * for a fact finds it by its name.
 */
import type { ElementAttributes } from '../shared/native-attributes.ts'

const { columns = false, terms = false } = defineProps<
  ElementAttributes & {
    /**
     * Whether the pairs stand side by side, in as many columns as there is room for. Only for short values.
     *
     * @default false
     */
    columns?: boolean
    /**
     * Whether people look for the names themselves, such as terms with an explanation. They then look like text.
     *
     * @default false
     */
    terms?: boolean
  }
>()

defineSlots<{
  /** Pairs of a name and a value. */
  default(): unknown
}>()
</script>

<template>
  <dl
    class="description-list"
    :class="{ 'description-list-in-columns': columns, 'description-list-of-terms': terms }"
  >
    <slot />
  </dl>
</template>
