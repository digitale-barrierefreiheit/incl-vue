<script setup lang="ts">
/**
 * Component with its variants and states, and the way to its page in the manual.
 */
import { MANUAL } from '../brand/addresses.ts'

const { name, page } = defineProps<{
  /** Name of the component in the manual. */
  name: string
  /** Name of its page in the address of the manual, where that is not the name of the component. */
  page?: string
}>()

defineSlots<{
  /** Variants and states. */
  default(): unknown
}>()

/**
 * Name of the component as part of an address.
 */
const slug = computed(() => name.toLowerCase().replaceAll(' ', '-'))
</script>

<template>
  <h2 :id="slug" lang="en">{{ name }}</h2>
  <slot />
  <p>
    <DbfLink :to="`${MANUAL}/komponenten/${page ?? slug}`"
      ><span lang="en">{{ name }}</span> im Handbuch</DbfLink
    >
  </p>
</template>
