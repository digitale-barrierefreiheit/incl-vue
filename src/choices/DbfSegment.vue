<script setup lang="ts">
/**
 * Segment of a segmented button: a choice of one or two words. It always stands in a segmented
 * button, which shows its hint.
 */
import { useControlIds } from '../shared/control-ids.ts'
import { ControlLabel } from '../shared/ControlLabel.ts'
import type { ControlAttributes } from '../shared/native-attributes.ts'
import { useTooltips } from '../tooltips/use-tooltips.ts'
import { switchOnEnter } from './enter-key.ts'
import { useRadioChoices } from './radio-choices.ts'

defineOptions({ inheritAttrs: false })

const {
  id,
  value,
  icon,
  hideLabel = false,
  disabled = false,
} = defineProps<
  ControlAttributes & {
    /** Id of the input. The segmented button gives it one. */
    id?: string
    /** Value of the segment in the model of the segmented button. */
    value: string
    /** Name of a symbol before the label, such as `mail`. */
    icon?: string
    /**
     * Whether only the symbol is visible. Screen readers still read the label, and a tooltip shows it.
     *
     * @default false
     */
    hideLabel?: boolean
    /**
     * Whether the segment is not available at the moment, only while it is not the chosen one. Only
     * with a `hint` that says why.
     *
     * @default false
     */
    disabled?: boolean
    /** Why the segment is not available. The sentence stands below the segmented button. */
    hint?: string
  }
>()

defineSlots<{
  /** Label of the segment. */
  default(): unknown
}>()

/**
 * Model and name that the segment shares with the others.
 */
const { chosenValue, name } = useRadioChoices()

/**
 * Id of the input.
 */
const { controlId } = useControlIds(() => id)

useTooltips()
</script>

<template>
  <label class="segment">
    <input
      v-bind="$attrs"
      :id="controlId"
      v-model="chosenValue"
      class="segment-control"
      type="radio"
      :name
      :value
      :disabled
      @keydown="switchOnEnter"
    />
    <span v-if="icon" :class="`icon icon-${icon}`" aria-hidden="true"></span>
    <ControlLabel :visually-hidden="hideLabel"><slot /></ControlLabel>
  </label>
</template>
