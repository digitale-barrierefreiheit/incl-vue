<script setup lang="ts">
/**
 * Button for something that people can do with the chosen rows of a data table. It always is available: without a
 * choice, a message says what is missing.
 */
import DbfButton from '../actions/DbfButton.vue'
import type { ButtonAttributes } from '../shared/native-attributes.ts'
import type { DbfDataTableAction } from './contents.ts'

const { action, isFilled = false } = defineProps<
  ButtonAttributes & {
    /** What the button does. */
    action: DbfDataTableAction
    /**
     * Whether the button is the one that people need most now.
     *
     * @default false
     */
    isFilled?: boolean
  }
>()
</script>

<template>
  <DbfButton
    type="submit"
    :variant="isFilled ? 'primary' : 'secondary'"
    name="aktion"
    :value="action.name"
  >
    <template v-if="action.icon" #icon><span :class="`icon icon-${action.icon}`" /></template>
    {{ action.label }}
  </DbfButton>
</template>
