<script setup lang="ts">
/**
 * Frame of a field: its label, its hint and its error message in the order in which people need
 * them, and below them the control of the slot, which is connected with all of them.
 */
import { computed } from 'vue'
import { useControlIds } from '../shared/control-ids.ts'
import { warnWhen } from '../shared/developer-warnings.ts'
import FieldNotes from '../shared/FieldNotes.vue'
import { isInFilter } from '../shared/filter-fields.ts'
import { LabelWords } from '../shared/LabelWords.ts'
import { QuestionTitle } from '../shared/QuestionTitle.ts'
import { referTo } from '../shared/references.ts'

defineOptions({ inheritAttrs: false })

const {
  id,
  ariaDescribedby,
  label,
  labelId,
  hint,
  furtherNotes,
  error,
  optional = false,
  asPageTitle = false,
  setting = false,
  locked = false,
  hasScript = false,
} = defineProps<{
  /** Id of the control, if the app gives one. */
  id?: string
  /** Ids of further descriptions of the control that the app has written. */
  ariaDescribedby?: string
  /** What belongs in the field. */
  label: string
  /** Id of the label, for a control that is no field of the browser and has to name itself with it. */
  labelId?: string
  /** Sentence that helps to answer. */
  hint?: string
  /** Ids of what the slot `notes` shows, if it describes the control, too. */
  furtherNotes?: string
  /** What is wrong with the answer and how to correct it. */
  error?: string
  /**
   * Whether people may leave the field empty.
   *
   * @default false
   */
  optional?: boolean
  /**
   * Whether the label is the title of the page.
   *
   * @default false
   */
  asPageTitle?: boolean
  /**
   * Whether the field shows a setting, which always has a value, instead of a question.
   *
   * @default false
   */
  setting?: boolean
  /**
   * Whether people cannot change the answer at the moment.
   *
   * @default false
   */
  locked?: boolean
  /**
   * Whether the scripts run that answer the buttons in the field. Until then these buttons only keep their place.
   *
   * @default false
   */
  hasScript?: boolean
}>()

defineSlots<{
  /** The control, which takes over the attributes that connect it with its label and its notes. */
  default(control: Record<string, unknown>): unknown
  /** What helps to answer besides the hint, such as the rules for a password. */
  notes?(): unknown
}>()

/**
 * Ids that connect the control with its label and its notes.
 */
const { controlId, hintId, errorId } = useControlIds(() => id)

/**
 * Whether the field belongs to a filter, which nobody has to fill in.
 */
const isFilter = isInFilter()

/**
 * Attributes that tell screen readers how to answer and whether something is wrong.
 */
const controlAttributes = computed(() => ({
  id: controlId.value,
  'aria-describedby': referTo(
    ariaDescribedby,
    hint && hintId.value,
    furtherNotes,
    error && errorId.value,
  ),
  'aria-invalid': locked ? undefined : Boolean(error),
  'aria-required': locked || optional || setting || isFilter ? undefined : true,
}))

warnWhen(
  () => locked && !hint,
  'A field that is read-only or disabled needs a `hint` that says why.',
)
</script>

<template>
  <div class="field" :data-has-script="hasScript ? '' : undefined">
    <QuestionTitle :as-page-title>
      <label :id="labelId" class="field-label" :for="controlId">
        <LabelWords :words="label" :optional="optional && !setting" />
      </label>
    </QuestionTitle>
    <FieldNotes :hint :hint-id :error :error-id><slot name="notes" /></FieldNotes>
    <slot v-bind="{ ...$attrs, ...controlAttributes }" />
  </div>
</template>
