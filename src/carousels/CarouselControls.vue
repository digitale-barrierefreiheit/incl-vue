<script setup lang="ts">
/**
 * What leads through a carousel and says where people are: two arrows with a dot for every item between them, or two
 * buttons with words beside a number.
 */
import { computed, useId } from 'vue'
import StepButton from './StepButton.vue'

const { previousLabel, nextLabel, words, number, front, inView, total } = defineProps<{
  /** Name of the button that leads back. */
  previousLabel: string
  /** Name of the button that leads on. */
  nextLabel: string
  /** Whether the buttons show their names. */
  words: boolean
  /** Number of the items in view, such as „Bild 2 von 5“. */
  number: string
  /** Position of the first item in view, from 0 on. */
  front: number
  /** Number of items in view. */
  inView: number
  /** Number of all items. */
  total: number
}>()

const emit = defineEmits<{
  /** Someone wants to see the next item or the previous one. */
  step: [distance: 1 | -1]
}>()

/**
 * Id of the number, which says why a button leads no further.
 */
const numberId = useId()

/**
 * Position behind the last item in view.
 */
const end = computed(() => front + inView)

/**
 * The button that leads back.
 */
const previous = computed(() => ({
  back: true,
  words,
  label: previousLabel,
  reasonId: front > 0 ? undefined : numberId,
  onClick: () => emit('step', -1),
}))

/**
 * The button that leads on.
 */
const next = computed(() => ({
  words,
  label: nextLabel,
  reasonId: end.value < total ? undefined : numberId,
  onClick: () => emit('step', 1),
}))
</script>

<template>
  <div class="carousel-controls">
    <template v-if="words">
      <div class="carousel-buttons">
        <StepButton v-bind="previous" />
        <StepButton v-bind="next" />
      </div>
      <p :id="numberId" class="carousel-count">{{ number }}</p>
    </template>
    <template v-else>
      <StepButton v-bind="previous" />
      <div class="carousel-dots" aria-hidden="true">
        <span
          v-for="(_, position) in total"
          :key="position"
          :data-in-view="position >= front && position < end ? '' : undefined"
        ></span>
      </div>
      <StepButton v-bind="next" />
    </template>
  </div>
  <p v-if="!words" :id="numberId" class="carousel-count visually-hidden">{{ number }}</p>
</template>
