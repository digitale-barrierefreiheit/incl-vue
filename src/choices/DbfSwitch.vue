<script setup lang="ts">
/**
 * Switch: turns a setting on or off, which applies at once and without a button that saves it. It
 * always stands in a switch group.
 */
import { revealNotices } from '../notices/notice-reveal.ts'
import { useControlIds } from '../shared/control-ids.ts'
import { warnWhen } from '../shared/developer-warnings.ts'
import type { ControlAttributes } from '../shared/native-attributes.ts'
import { referTo } from '../shared/references.ts'
import { ChoiceLabel } from './ChoiceLabel.ts'
import { switchOnEnter } from './enter-key.ts'

defineOptions({ inheritAttrs: false })

const {
  id,
  ariaDescribedby,
  hint,
  showCheckMark = false,
  disabled = false,
} = defineProps<
  ControlAttributes & {
    /** Id of the input. The group gives it one. */
    id?: string
    /** Ids of further descriptions that the app has written. */
    ariaDescribedby?: string
    /** Sentence that explains the setting. */
    hint?: string
    /**
     * Whether a check mark shows, besides color and knob, that the setting is on. The same for all
     * switches of a page. People who have set more contrast on their device always see it.
     *
     * @default false
     */
    showCheckMark?: boolean
    /**
     * Whether the setting is not available at the moment. Only with a `hint` that says why.
     *
     * @default false
     */
    disabled?: boolean
  }
>()

/**
 * Whether the setting is on. If it cannot be saved, the app sets it back and opens the notice.
 */
const isOn = defineModel<boolean>({ required: true })

defineSlots<{
  /** Name of the setting. */
  default(): unknown
  /** A `DbfNotice` with `live="assertive"` that says that the setting could not be saved. */
  notice?(): unknown
}>()

/**
 * Ids of the input and its hint.
 */
const { controlId, hintId } = useControlIds(() => id)

revealNotices()

warnWhen(() => disabled && !hint, 'A disabled switch needs a `hint` that says why.')
</script>

<template>
  <label class="switch" :class="{ 'switch-with-check-mark': showCheckMark }">
    <input
      v-bind="$attrs"
      :id="controlId"
      v-model="isOn"
      class="switch-control"
      type="checkbox"
      role="switch"
      :disabled
      :aria-describedby="referTo(ariaDescribedby, hint && hintId)"
      @keydown="switchOnEnter"
    />
    <ChoiceLabel><slot /></ChoiceLabel>
  </label>
  <p v-if="hint" :id="hintId" class="field-choice-hint">{{ hint }}</p>
  <slot name="notice" />
</template>
