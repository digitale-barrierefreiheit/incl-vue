<script setup lang="ts">
/**
 * Group of radio buttons: a question to which exactly one answer applies, or a setting. A segmented
 * button can take the place of the radio buttons for two to four short answers.
 */
import { computed, ref, useId } from 'vue'
import { isInFilter } from '../shared/filter-fields.ts'
import LabeledGroup from '../shared/LabeledGroup.vue'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { referTo } from '../shared/references.ts'
import { SlotNodes } from '../shared/SlotNodes.ts'
import DbfSegmentedButton from './DbfSegmentedButton.vue'
import { shareRadioChoices } from './radio-choices.ts'
import { useChoices } from './use-choices.ts'

const {
  id,
  ariaDescribedby,
  legend,
  hint,
  error,
  optional = false,
  asPageTitle = false,
  setting = false,
  name,
} = defineProps<
  ElementAttributes & {
    /** Id for the first available radio button, to which the error summary leads. */
    id?: string
    /** Ids of further descriptions that the app has written. */
    ariaDescribedby?: string
    /** Question that the radio buttons answer. */
    legend: string
    /** Sentence that helps to answer. */
    hint?: string
    /** What is wrong with the answer and how to correct it, without the word “Fehler:”. */
    error?: string
    /**
     * Whether people may leave the question unanswered. The legend says so.
     *
     * @default false
     */
    optional?: boolean
    /**
     * Whether the legend is the title of the page. Only on a page that asks nothing else.
     *
     * @default false
     */
    asPageTitle?: boolean
    /**
     * Whether the group shows a setting, which always has a value, instead of a question.
     *
     * @default false
     */
    setting?: boolean
    /** Name under which a form sends the answer. */
    name?: string
  }
>()

/**
 * Value of the chosen radio button, empty as long as none is chosen.
 */
const chosenValue = defineModel<string>({ default: '' })

defineSlots<{
  /** Radio buttons, or one segmented button. */
  default(): unknown
}>()

/**
 * Name for a group to which the app gives none.
 */
const generatedName = useId()

/**
 * Ids of the reasons why segments are not available, if a segmented button stands in the group.
 */
const segmentReasonIds = ref<(string | undefined)[]>([])

shareRadioChoices({ chosenValue, name: computed(() => name ?? generatedName), segmentReasonIds })

/**
 * The radio buttons in the slot and what the group has to know about them.
 */
const { groupIds, nodes, choices, reasonIds, identifyChoice } = useChoices(() => id)

/**
 * Ids of the hint and the error message of the group.
 */
const { hintId, errorId } = groupIds

/**
 * Whether a segmented button takes the place of the radio buttons.
 */
const holdsSegments = computed(() =>
  choices.value.some((choice) => choice.node.type === DbfSegmentedButton),
)

/**
 * Whether the group belongs to a filter, in which nobody has to choose anything.
 */
const isFilter = isInFilter()

/**
 * What the group says about itself.
 */
const groupDescription = computed(() =>
  referTo(
    ariaDescribedby,
    hint && hintId.value,
    ...(holdsSegments.value ? segmentReasonIds.value : reasonIds.value),
    error && errorId.value,
  ),
)
</script>

<template>
  <LabeledGroup
    role="radiogroup"
    :legend
    :hint
    :hint-id
    :error
    :error-id
    :optional="optional && !setting"
    :as-page-title
    :aria-describedby="groupDescription"
    :aria-invalid="Boolean(error)"
    :aria-required="!(optional || setting || isFilter) || undefined"
  >
    <SlotNodes v-if="holdsSegments" :nodes :attributes-of="identifyChoice" />
    <div v-else class="field-choices">
      <SlotNodes :nodes :attributes-of="identifyChoice" />
    </div>
  </LabeledGroup>
</template>
