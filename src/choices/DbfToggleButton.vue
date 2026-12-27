<script setup lang="ts">
/**
 * Toggle button: switches something on until someone switches it off again, such as captions. In a
 * checkbox group it is a short answer that people may choose together with others.
 */
import { computed } from 'vue'
import { useControlIds } from '../shared/control-ids.ts'
import { ControlLabel } from '../shared/ControlLabel.ts'
import { warnWhen } from '../shared/developer-warnings.ts'
import { vEarlyChoices } from '../shared/early-choices.ts'
import type { ControlAttributes } from '../shared/native-attributes.ts'
import { referTo } from '../shared/references.ts'
import { findButtonBar } from '../toolbars/bar-context.ts'
import { useButtonFace } from '../toolbars/button-face.ts'
import ReasonPopover from '../toolbars/ReasonPopover.vue'
import { useTooltips } from '../tooltips/use-tooltips.ts'
import { useCheckedModel } from './checked-values.ts'
import { switchOnEnter } from './enter-key.ts'

defineOptions({ inheritAttrs: false })

const {
  id,
  ariaDescribedby,
  value,
  icon,
  hideLabel = false,
  hideCheckMark = false,
  disabled = false,
  hint,
  hintId,
} = defineProps<
  ControlAttributes & {
    /** Id of the input. */
    id?: string
    /** Ids of what a group says about the toggle button. */
    ariaDescribedby?: string
    /** Value of the toggle button in the model of its checkbox group. */
    value?: string
    /** Name of a symbol before the label, such as `captions`. */
    icon?: string
    /**
     * Whether only the symbol is visible. Screen readers still read the label, and a tooltip shows it.
     *
     * @default false
     */
    hideLabel?: boolean
    /**
     * Whether the toggle button shows no check mark while it is on. Only without a symbol.
     *
     * @default false
     */
    hideCheckMark?: boolean
    /**
     * Whether the toggle button is not available at the moment. Only with a `hint` or a `hintId`.
     *
     * @default false
     */
    disabled?: boolean
    /**
     * Why the toggle button is not available. The sentence stands below it, in a toolbar in a popover that opens once
     * people press the button.
     */
    hint?: string
    /** Id of a sentence on the page that says why, also for several toggle buttons. */
    hintId?: string
  }
>()

/**
 * Whether the toggle button is on, if it does not belong to a group with a model.
 */
const isOn = defineModel<boolean>({ default: false })

defineSlots<{
  /** Label of the toggle button, which stays the same whether it is on or off. */
  default(): unknown
}>()

/**
 * Model that the toggle button changes.
 */
const model = useCheckedModel(isOn)

/**
 * Ids of the input and the hint below it.
 */
const { controlId, hintId: ownHintId } = useControlIds(() => id)

/**
 * What the toggle button shows.
 */
const face = useButtonFace(() => ({ icon, hideLabel }))

/**
 * Whether the toggle button stands in a toolbar. There it stays reachable with the keyboard while it is not available.
 */
const isInBar = findButtonBar() !== undefined

/**
 * Whether the page has the hint. In a toolbar it is only there while it is the reason for something.
 */
const hasHint = computed(() => Boolean(hint) && (disabled || !isInBar))

useTooltips()

warnWhen(
  () => disabled && !hint && !hintId,
  'A disabled toggle button needs a `hint` or a `hintId` that says why.',
)
</script>

<template>
  <label
    v-early-choices
    class="toggle-button"
    :class="{ 'toggle-button-without-check-mark': hideCheckMark }"
  >
    <input
      v-bind="$attrs"
      :id="controlId"
      v-model="model"
      class="toggle-button-control"
      type="checkbox"
      :value
      :disabled="disabled && !isInBar"
      :aria-disabled="(disabled && isInBar) || undefined"
      :aria-describedby="referTo(ariaDescribedby, hintId ?? (hasHint && ownHintId))"
      @keydown="switchOnEnter"
    />
    <span v-if="face.icon" :class="`icon icon-${face.icon}`" aria-hidden="true"></span>
    <ControlLabel :visually-hidden="face.hideLabel"><slot /></ControlLabel>
  </label>
  <template v-if="hasHint">
    <ReasonPopover v-if="isInBar" :id="ownHintId" :reason="hint!" />
    <p v-else :id="ownHintId">{{ hint }}</p>
  </template>
</template>
