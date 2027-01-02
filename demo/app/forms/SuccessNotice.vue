<script setup lang="ts">
/**
 * Notice below the title of a page, which says once that something on the page before has worked.
 */
import { useSuccess } from './use-success.ts'

/**
 * What people have finished last.
 */
const success = useSuccess()

/**
 * What they had finished when this page opened.
 */
const ownSuccess = success.value

onBeforeUnmount(() => {
  if (success.value === ownSuccess) success.value = undefined
})
</script>

<template>
  <DbfNotice
    v-if="success && success === ownSuccess"
    type="success"
    :heading-level="2"
    :title="success.sentence"
  >
    {{ success.details }}
  </DbfNotice>
</template>
