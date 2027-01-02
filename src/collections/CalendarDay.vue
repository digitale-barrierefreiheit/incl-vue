<script setup lang="ts">
/**
 * Day of an event as a large number with its month and its weekday. Screen readers read it out as one date.
 */
import { computed, useTemplateRef } from 'vue'
import { warnWhen } from '../shared/developer-warnings.ts'
import { usePageLanguage } from '../shared/page-language.ts'
import { describeDay } from './calendar-day.ts'

const { date } = defineProps<{
  /** Date as the `datetime` of a `<time>` names it. */
  date: string
}>()

/**
 * Line with the day.
 */
const line = useTemplateRef<HTMLElement>('line')

/**
 * Language of the page.
 */
const language = usePageLanguage(() => line.value)

/**
 * Words for the day.
 */
const day = computed(() => describeDay(date, language.value))

warnWhen(
  () => !day.value,
  'The `date` of an entry begins with year, month and day, such as 2027-04-24.',
)
</script>

<template>
  <p v-if="day" ref="line" class="collection-date">
    <time class="calendar-day" :datetime="date">
      <span class="visually-hidden">{{ day.whole }}</span>
      {{ ' ' }}
      <span class="calendar-number" aria-hidden="true">{{ day.number }}</span>
      {{ ' ' }}
      <span class="calendar-month" aria-hidden="true">{{ day.month }}</span>
      {{ ' ' }}
      <span class="calendar-weekday" aria-hidden="true">{{ day.weekday }}</span>
    </time>
  </p>
</template>
