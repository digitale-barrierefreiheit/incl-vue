<script setup lang="ts">
/**
 * Group of a toolbar: buttons that belong together, either for actions or for something that stays on. In a ribbon its
 * name stands above them.
 */
import { warnWhen } from '../shared/developer-warnings.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { findButtonBar } from './bar-context.ts'

const { label } = defineProps<
  ElementAttributes & {
    /** Name of the group, a single word. Only in a ribbon, and required there. */
    label?: string
  }
>()

defineSlots<{
  /** Buttons for actions or toggle buttons, never both. */
  default(): unknown
}>()

/**
 * Whether the group stands in a ribbon.
 */
const isInRibbon = findButtonBar()?.isInRibbon

warnWhen(() => Boolean(isInRibbon) && !label, 'A group of buttons in a ribbon needs a `label`.')
</script>

<template>
  <fieldset v-if="isInRibbon" class="toolbar-group">
    <legend class="toolbar-group-label">{{ label }}</legend>
    <slot />
  </fieldset>
  <div v-else class="toolbar-group"><slot /></div>
</template>
