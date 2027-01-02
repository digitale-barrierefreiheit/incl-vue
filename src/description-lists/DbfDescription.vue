<script setup lang="ts">
/**
 * One pair of a description list: a name and its value, on request with a link that leads to where people change it.
 */
import { warnWhen } from '../shared/developer-warnings.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'

const { name, onlyLink = false } = defineProps<
  ElementAttributes & {
    /** What the value is about, without a colon. Not needed with the slot of the same name. */
    name?: string
    /**
     * Whether the value is a link that stands alone in its line. It then gets a target of 44 px.
     *
     * @default false
     */
    onlyLink?: boolean
  }
>()

const slots = defineSlots<{
  /** The value, with the part that people look for in a `<strong>` at its start. */
  default(): unknown
  /** The name if it holds more than text, such as a badge. It takes the place of the prop. */
  name?(): unknown
  /** Link below the value that leads to where people change it, such as „Name ändern“. */
  change?(): unknown
}>()

warnWhen(() => !name && !slots.name, 'A description needs a `name`, as a prop or as a slot.')
</script>

<template>
  <div>
    <dt>
      <slot name="name">{{ name }}</slot>
    </dt>
    <dd :class="{ 'record-link': onlyLink }"><slot /></dd>
    <dd v-if="$slots.change" class="record-link change-link"><slot name="change" /></dd>
  </div>
</template>
