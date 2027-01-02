<script setup lang="ts">
/**
 * List of all events, in which everybody finds a day at a glance.
 */
import { EVENTS } from './events.ts'

const { headingLevel, to } = defineProps<{
  /** Level of the title of every event. */
  headingLevel: 2 | 4
  /** Address to which the events lead, because they have no pages of their own. */
  to: string
}>()
</script>

<template>
  <DbfCollection type="date">
    <DbfCollectionItem
      v-for="{ title, start, time, place, text } in EVENTS"
      :key="title"
      :to
      :date="start"
      :heading-level
    >
      <template #title>{{ title }}</template>
      {{ text }}
      <template #facts>
        <li><span class="icon icon-time" aria-hidden="true"></span>{{ time }}</li>
        <li><span class="icon icon-location" aria-hidden="true"></span>{{ place }}</li>
      </template>
    </DbfCollectionItem>
  </DbfCollection>
</template>
