<script setup lang="ts">
/**
 * Group of checkboxes: a question to which several answers may apply, or a single consent. Toggle
 * buttons can take the place of the checkboxes; they stand beside one another.
 */
import { computed, useAttrs, type VNode } from 'vue'
import { isInFilter } from '../shared/filter-fields.ts'
import LabeledGroup from '../shared/LabeledGroup.vue'
import type { ControlAttributes } from '../shared/native-attributes.ts'
import { referTo } from '../shared/references.ts'
import { SlotNodes } from '../shared/SlotNodes.ts'
import { shareCheckedValues } from './checked-values.ts'
import { describeChoice } from './choice.ts'
import DbfToggleButton from './DbfToggleButton.vue'
import { useChoices } from './use-choices.ts'

defineOptions({ inheritAttrs: false })

const {
  id,
  ariaDescribedby,
  legend,
  hint,
  error,
  optional = false,
  asPageTitle = false,
} = defineProps<
  ControlAttributes & {
    /** Id for the first available checkbox, to which the error summary leads. */
    id?: string
    /** Ids of further descriptions that the app has written. */
    ariaDescribedby?: string
    /** Question that the checkboxes answer. */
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
  }
>()

/**
 * Values of the chosen checkboxes.
 */
const values = defineModel<string[]>({ default: () => [] })

defineSlots<{
  /** Checkboxes, or toggle buttons for short answers. */
  default(): unknown
}>()

/**
 * Attributes that the app gives to the group, which belong to every input.
 */
const attributes = useAttrs()

shareCheckedValues(values)

/**
 * The checkboxes in the slot and what the group has to know about them.
 */
const { groupIds, nodes, choices, reasonIds, findChoice } = useChoices(() => id)

/**
 * Ids of the hint and the error message of the group.
 */
const { hintId, errorId } = groupIds

/**
 * Whether the group holds a single checkbox, which then carries everything said about the group.
 */
const isSingle = computed(() => choices.value.length === 1)

/**
 * Whether the group belongs to a filter, in which nobody has to choose anything.
 */
const isFilter = isInFilter()

/**
 * Whether toggle buttons take the place of the checkboxes.
 */
const holdsToggleButtons = computed(() =>
  choices.value.some((choice) => choice.node.type === DbfToggleButton),
)

/**
 * What the group says about itself: not the error message, because screen readers often leave out
 * the description of a group.
 */
const groupDescription = computed(() =>
  referTo(ariaDescribedby, !isSingle.value && hint && hintId.value, ...reasonIds.value),
)

/**
 * Tells whether people have to choose a checkbox. That can only be true for a single one.
 *
 * @param isAvailable - Whether people can choose it at the moment.
 * @returns Whether nobody gets on without it.
 */
function isRequired(isAvailable: boolean): boolean {
  return isAvailable && isSingle.value && !optional && !isFilter
}

/**
 * Connects a checkbox with its group. One that is not available is neither required nor wrong,
 * because nobody can change it.
 *
 * @param node - Node in the slot of the group.
 * @returns Attributes for the input of the checkbox.
 */
function connectCheckbox(node: VNode): Record<string, unknown> {
  const choice = findChoice(node)
  if (!choice) return {}
  const singleHintId = isSingle.value && hint && hintId.value
  const ownErrorId = choice.isAvailable && error && errorId.value
  return {
    ...attributes,
    id: choice.id,
    'aria-describedby': describeChoice(choice, singleHintId, ownErrorId),
    'aria-invalid': choice.isAvailable ? Boolean(error) : undefined,
    'aria-required': isRequired(choice.isAvailable) || undefined,
  }
}
</script>

<template>
  <LabeledGroup
    :legend
    :hint
    :hint-id
    :error
    :error-id
    :optional
    :as-page-title
    :aria-describedby="groupDescription"
  >
    <div :class="holdsToggleButtons ? 'actions' : 'field-choices'">
      <SlotNodes :nodes :attributes-of="connectCheckbox" />
    </div>
  </LabeledGroup>
</template>
