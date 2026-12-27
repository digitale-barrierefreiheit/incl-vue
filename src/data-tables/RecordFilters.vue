<script setup lang="ts">
/**
 * Filters of a data table: up to three fields, and the button that applies them. A table that changed with every click
 * would distract people, and on a phone they would not notice the change.
 */
import DbfButton from '../actions/DbfButton.vue'
import { beginFilter } from '../shared/filter-fields.ts'

defineSlots<{
  /** Fields of the filter. */
  default(): unknown
}>()

beginFilter()
</script>

<template>
  <div class="data-table-filters">
    <slot />
    <DbfButton type="submit" variant="secondary">Filtern</DbfButton>
  </div>
</template>
