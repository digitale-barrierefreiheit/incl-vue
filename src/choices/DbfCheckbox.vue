<script setup lang="ts">
/**
 * Checkbox: an answer that people may choose together with others, or a single consent. It always
 * stands in a checkbox group.
 */
import { useControlIds } from '../shared/control-ids.ts'
import { ControlLabel } from '../shared/ControlLabel.ts'
import { warnWhen } from '../shared/developer-warnings.ts'
import type { ControlAttributes } from '../shared/native-attributes.ts'
import { referTo } from '../shared/references.ts'
import { useCheckedModel } from './checked-values.ts'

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
    /** Ids of what the group says about the checkbox. */
    ariaDescribedby?: string
    /** Value of the checkbox in the model of its group. */
    value?: string
    /** Sentence that explains the answer. Screen readers read it out when it changes. */
    hint?: string
    /**
     * Whether the answer is not available at the moment. Only with a `hint` that says why.
     *
     * @default false
     */
    disabled?: boolean
  }
>()

/**
 * Whether a single checkbox is chosen, if its group has no model.
 */
const isChecked = defineModel<boolean>({ default: false })

defineSlots<{
  /** Label of the checkbox. */
  default(): unknown
}>()

/**
 * Model that the checkbox changes.
 */
const model = useCheckedModel(isChecked)

/**
 * Ids of the input and its hint.
 */
const { controlId, hintId } = useControlIds(() => id)

warnWhen(() => disabled && !hint, 'A disabled checkbox needs a `hint` that says why.')
</script>

<template>
  <label class="field-choice">
    <input
      v-bind="$attrs"
      :id="controlId"
      v-model="model"
      class="field-checkbox"
      type="checkbox"
      :value
      :disabled
      :aria-describedby="referTo(ariaDescribedby, hint && hintId)"
    />
    <ControlLabel><slot /></ControlLabel>
  </label>
  <p v-if="hint" :id="hintId" class="field-choice-hint" role="status">{{ hint }}</p>
</template>
