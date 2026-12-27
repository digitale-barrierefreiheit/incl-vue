<script setup lang="ts">
/**
 * Segmented button: two to four short choices side by side, of which exactly one is on, such as the
 * view of a list. In a radio group it takes the place of the radio buttons.
 */
import { computed, useId, watchPostEffect, type VNode } from 'vue'
import { warnWhen } from '../shared/developer-warnings.ts'
import { vEarlyChoices } from '../shared/early-choices.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { isPropMixed, readTextProp } from '../shared/node-props.ts'
import { referTo } from '../shared/references.ts'
import { SlotNodes } from '../shared/SlotNodes.ts'
import { findButtonBar } from '../toolbars/bar-context.ts'
import { describeChoice, type Choice } from './choice.ts'
import { findRadioGroup, shareRadioChoices } from './radio-choices.ts'
import { identifyHints } from './segment-hints.ts'
import { useChoices } from './use-choices.ts'

defineOptions({ inheritAttrs: false })

const {
  id,
  ariaDescribedby,
  legend,
  hideLegend = false,
  name,
  hideCheckMark = false,
  equalWidth = false,
  shortWords = false,
  disabled = false,
  hint,
} = defineProps<
  ElementAttributes & {
    /** Id of the segmented button; in a radio group, that of the first available segment. */
    id?: string
    /** Ids of further descriptions that the app has written. */
    ariaDescribedby?: string
    /** What people choose. Required except in a radio group, which asks the question. */
    legend?: string
    /**
     * Whether only screen readers read the legend, because it is clear from the context.
     *
     * @default false
     */
    hideLegend?: boolean
    /** Name that the segments share. */
    name?: string
    /**
     * Whether the chosen segment shows no check mark. Only without symbols.
     *
     * @default false
     */
    hideCheckMark?: boolean
    /**
     * Whether all segments are as wide as the widest.
     *
     * @default false
     */
    equalWidth?: boolean
    /**
     * Whether two or three segments stay beside each other on most smartphones too. Only if every segment has
     * a single word with five letters at most and no symbol.
     *
     * @default false
     */
    shortWords?: boolean
    /**
     * Whether no segment is available at the moment. Only with a `hint` that says why.
     *
     * @default false
     */
    disabled?: boolean
    /** Why nobody can choose at the moment. */
    hint?: string
  }
>()

/**
 * Value of the chosen segment, unless a radio group holds it.
 */
const ownValue = defineModel<string>({ default: '' })

defineSlots<{
  /** Segments of the segmented button. */
  default(): unknown
}>()

/**
 * Radio group whose question the segments answer, if there is one.
 */
const group = findRadioGroup()

/**
 * Value of the chosen segment.
 */
const chosenValue = group?.chosenValue ?? ownValue

/**
 * Whether the segmented button stands in a toolbar of a ribbon.
 */
const isInRibbon = findButtonBar()?.isInRibbon

/**
 * Class of the legend. In a ribbon it looks like the name of a group.
 */
const legendClass = computed(() => {
  if (isInRibbon) return 'toolbar-group-label'
  return hideLegend ? 'visually-hidden' : undefined
})

/**
 * Name for a segmented button to which neither the app nor a group gives one.
 */
const generatedName = useId()

shareRadioChoices({
  chosenValue,
  name: computed(() => name ?? group?.name.value ?? generatedName),
})

/**
 * The segments in the slot and what the segmented button has to know about them.
 */
const {
  groupIds,
  nodes,
  choices: segments,
  findChoice: findSegment,
} = useChoices(() => (group ? id : undefined))

/**
 * Reads the hint of a segment.
 *
 * @param segment - Segment of the segmented button.
 * @returns Words of the hint, or `undefined` without one.
 */
function readHint(segment: Choice): string | undefined {
  return readTextProp(segment.node, 'hint')
}

/**
 * Ids of all hints by their words.
 */
const hintIds = computed(() =>
  identifyHints([hint, ...segments.value.map(readHint)], groupIds.controlId.value),
)

/**
 * Id of the reason why no segment is available.
 */
const commonReasonId = computed(() => (disabled && hint ? hintIds.value.get(hint) : undefined))

/**
 * Segments that people cannot choose, although others are available.
 */
const unavailableSegments = computed(() => segments.value.filter((segment) => !segment.isAvailable))

/**
 * Ids of the reasons why segments are not available, each once.
 */
const reasonIds = computed(() => [
  ...new Set([
    commonReasonId.value,
    ...unavailableSegments.value.map((segment) => hintIds.value.get(readHint(segment) ?? '')),
  ]),
])

/**
 * Attributes of the fieldset. In a radio group a plain element takes its place, because the group is
 * the fieldset.
 */
const fieldsetAttributes = computed(() =>
  group
    ? {}
    : {
        id,
        role: 'radiogroup',
        disabled,
        'aria-describedby': referTo(ariaDescribedby, ...reasonIds.value),
      },
)

/**
 * Connects a segment with its hint and with the reason why no segment is available.
 *
 * @param node - Node in the slot of the segmented button.
 * @returns Attributes for the input of the segment.
 */
function connectSegment(node: VNode): Record<string, unknown> {
  const segment = findSegment(node)
  if (!segment) return {}
  const segmentHintId = hintIds.value.get(readHint(segment) ?? '')
  return {
    id: segment.id,
    'aria-describedby': describeChoice(segment, segmentHintId, commonReasonId.value),
    disabled: !segment.isAvailable || (group !== undefined && disabled),
  }
}

watchPostEffect(() => {
  if (group?.segmentReasonIds) group.segmentReasonIds.value = reasonIds.value
})

warnWhen(
  () => !group && !legend,
  'A segmented button needs a `legend`, except in a radio group, which asks the question.',
)
warnWhen(
  () => (disabled && !hint) || unavailableSegments.value.some((segment) => !readHint(segment)),
  'A segmented button or a segment that is disabled needs a `hint` that says why.',
)
warnWhen(
  () =>
    !disabled &&
    unavailableSegments.value.some(
      (segment) => readTextProp(segment.node, 'value') === chosenValue.value,
    ),
  'The chosen segment is the one that is disabled. Disable another segment or all of them.',
)
warnWhen(
  () => isPropMixed(nodes.value, 'icon'),
  'Either every segment of a segmented button has an `icon` or none.',
)
</script>

<template>
  <component
    :is="group ? 'div' : 'fieldset'"
    v-early-choices
    v-bind="{ ...$attrs, ...fieldsetAttributes }"
    class="segmented-button"
    :class="{
      'segmented-button-without-check-mark': hideCheckMark,
      'segmented-button-short-words': shortWords,
    }"
  >
    <legend v-if="!group" :class="legendClass">{{ legend }}</legend>
    <div v-if="equalWidth" class="segmented-button-equal">
      <SlotNodes :nodes :attributes-of="connectSegment" />
    </div>
    <SlotNodes v-else :nodes :attributes-of="connectSegment" />
  </component>
  <div role="status" :class="{ 'visually-hidden': hintIds.size === 0 }">
    <p v-for="[words, hintId] in hintIds" :id="hintId" :key="hintId">{{ words }}</p>
  </div>
</template>
