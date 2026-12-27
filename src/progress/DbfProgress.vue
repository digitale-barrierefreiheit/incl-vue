<script setup lang="ts">
/**
 * Bar that shows how far something has got, such as an upload. What people can do before and afterwards stands in
 * its place while nothing goes on, so the component always stays on the page.
 */
import { useId, useTemplateRef, watch } from 'vue'
import DbfButton from '../actions/DbfButton.vue'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { useSpokenLine } from '../shared/spoken-line.ts'
import { useFocusHandover } from './focus-handover.ts'

defineOptions({ inheritAttrs: false })

const {
  running,
  label,
  value,
  max = 100,
  valueText,
  doneLabel,
  cancellable = false,
} = defineProps<
  ElementAttributes & {
    /** Whether something goes on now. Only then the bar shows. */
    running: boolean
    /** What goes on. Screen readers say it at the start. */
    label: string
    /** How much is done. */
    value: number
    /**
     * How much there is to do.
     *
     * @default 100
     */
    max?: number
    /** The value in words, such as „12 von 20 MB“. */
    valueText: string
    /** What screen readers say at the end if everything is done. */
    doneLabel?: string
    /**
     * Whether people can stop it with a button.
     *
     * @default false
     */
    cancellable?: boolean
  }
>()

const emit = defineEmits<{
  /** Someone presses the button that stops it. */
  cancel: []
}>()

defineSlots<{
  /** What stands in the place of the bar before and afterwards, such as a button or a link to a file. */
  default(): unknown
}>()

/**
 * Id of the bar, to which its label belongs.
 */
const barId = useId()

/**
 * Id of the label, which also tells one button from that of another bar.
 */
const labelId = useId()

/**
 * Id of the button.
 */
const buttonId = useId()

/**
 * The bar with everything that belongs to it, as long as something goes on.
 */
const frame = useTemplateRef<HTMLElement>('frame')

/**
 * Element with what only screen readers say.
 */
const status = useTemplateRef<HTMLElement>('status')

/**
 * What only screen readers say.
 */
const { words, say, clear } = useSpokenLine()

useFocusHandover(frame, status, () => running)

watch(
  () => running,
  () => {
    const sentence = running ? label : value >= max && doneLabel
    if (sentence) say(sentence)
    else clear()
  },
)
</script>

<template>
  <div v-if="running" v-bind="$attrs" ref="frame" class="progress">
    <label :id="labelId" class="progress-label" :for="barId">{{ label }}</label>
    <progress :id="barId" class="progress-bar" :max :value :aria-valuetext="valueText"></progress>
    <p class="progress-value">{{ valueText }}</p>
    <DbfButton
      v-if="cancellable"
      :id="buttonId"
      variant="quiet"
      :aria-labelledby="`${buttonId} ${labelId}`"
      @click="emit('cancel')"
    >
      Abbrechen
    </DbfButton>
  </div>
  <slot v-else />
  <div ref="status" class="visually-hidden" role="status">{{ words }}</div>
</template>
