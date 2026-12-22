<script setup lang="ts">
/**
 * Group of switches: settings that belong together, such as those of a video.
 */
import { warnWhen } from '../shared/developer-warnings.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { isPropMixed } from '../shared/node-props.ts'
import { referTo } from '../shared/references.ts'
import { SlotNodes } from '../shared/SlotNodes.ts'
import LabeledGroup from './LabeledGroup.vue'
import { useChoices } from './use-choices.ts'

const {
  ariaDescribedby,
  legend,
  hint,
  switchesAtEnd = false,
} = defineProps<
  ElementAttributes & {
    /** Ids of further descriptions that the app has written. */
    ariaDescribedby?: string
    /** Name of the group. */
    legend: string
    /** Sentence that explains the settings. */
    hint?: string
    /**
     * Whether the switches stand at the end of the row instead of before their labels, as in the
     * settings of a phone. In a strongly enlarged window people then often see only one of both.
     *
     * @default false
     */
    switchesAtEnd?: boolean
  }
>()

const slots = defineSlots<{
  /** Switches of the group. */
  default(): unknown
}>()

/**
 * The switches in the slot and what the group has to know about them.
 */
const { groupIds, nodes, reasonIds, identifyChoice } = useChoices(
  () => slots.default,
  () => undefined,
)

/**
 * Ids of the hint and the error message of the group, which never shows one: a setting is no question
 * that people can answer wrongly.
 */
const { hintId, errorId } = groupIds

warnWhen(
  () => isPropMixed(nodes.value, 'showCheckMark'),
  'Either every switch of a group has `showCheckMark` or none.',
)
</script>

<template>
  <LabeledGroup
    :legend
    :hint
    :hint-id
    :error-id
    :aria-describedby="referTo(ariaDescribedby, hint && hintId, ...reasonIds)"
  >
    <div class="field-choices" :class="{ 'switches-at-end': switchesAtEnd }">
      <SlotNodes :nodes :attributes-of="identifyChoice" />
    </div>
  </LabeledGroup>
</template>
