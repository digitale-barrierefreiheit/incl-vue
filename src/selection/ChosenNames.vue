<script setup lang="ts">
/**
 * Names of chosen options that people do not see in the list above. Without a name, nothing of it shows.
 */
import type { DbfSelectionOption } from './option.ts'

const { label, options } = defineProps<{
  /** What stands above the names. */
  label: string
  /** The chosen options. */
  options: DbfSelectionOption[]
}>()
</script>

<template>
  <div class="selection-list-chosen">
    <p>{{ label }}</p>
    <ul class="selection-list-chosen-names" role="list">
      <li v-for="option in options" :key="option.value">{{ option.label }}</li>
    </ul>
  </div>
</template>
