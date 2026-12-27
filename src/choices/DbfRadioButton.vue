<script setup lang="ts">
/**
 * Radio button: an answer that people choose instead of the others. It always stands in a radio
 * group.
 */
import { useControlIds } from '../shared/control-ids.ts'
import { ControlLabel } from '../shared/ControlLabel.ts'
import { warnWhen } from '../shared/developer-warnings.ts'
import type { ControlAttributes } from '../shared/native-attributes.ts'
import { referTo } from '../shared/references.ts'
import { useRadioChoices } from './radio-choices.ts'

defineOptions({ inheritAttrs: false })

const {
  id,
  ariaDescribedby,
  value,
  hint,
  disabled = false,
} = defineProps<
  ControlAttributes & {
    /** Id of the input. The group gives it one. */
    id?: string
    /** Ids of further descriptions that the app has written. */
    ariaDescribedby?: string
    /** Value of the radio button in the model of its group. */
    value: string
    /** Sentence that explains the answer. */
    hint?: string
    /**
     * Whether the answer is not available at the moment. Only with a `hint` that says why.
     *
     * @default false
     */
    disabled?: boolean
  }
>()

defineSlots<{
  /** Label of the radio button. */
  default(): unknown
}>()

/**
 * Model and name that the radio button shares with the others of its group.
 */
const { chosenValue, name } = useRadioChoices()

/**
 * Ids of the input and its hint.
 */
const { controlId, hintId } = useControlIds(() => id)

warnWhen(() => disabled && !hint, 'A disabled radio button needs a `hint` that says why.')
</script>

<template>
  <label class="field-choice">
    <input
      v-bind="$attrs"
      :id="controlId"
      v-model="chosenValue"
      class="field-radio"
      type="radio"
      :name
      :value
      :disabled
      :aria-describedby="referTo(ariaDescribedby, hint && hintId)"
    />
    <ControlLabel><slot /></ControlLabel>
  </label>
  <p v-if="hint" :id="hintId" class="field-choice-hint">{{ hint }}</p>
</template>
