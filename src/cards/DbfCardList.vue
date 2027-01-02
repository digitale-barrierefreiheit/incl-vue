<script setup lang="ts">
/**
 * List of two to six cards of the same kind. Its columns follow its own width.
 */
import { computed } from 'vue'
import { warnWhen } from '../shared/developer-warnings.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { isPropMixed, isPropOn } from '../shared/node-props.ts'
import { isComponent } from '../shared/slot-nodes.ts'
import { SlotNodes } from '../shared/SlotNodes.ts'
import { useSlotNodes } from '../shared/use-slot-nodes.ts'

const { joined = false } = defineProps<
  ElementAttributes & {
    /**
     * Whether the cards join to one surface, as the parts of one whole. Only for cards with emphasis.
     *
     * @default false
     */
    joined?: boolean
  }
>()

defineSlots<{
  /** Two to six cards, all with or all without emphasis, all with or all without a destination. */
  default(): unknown
}>()

/**
 * Everything in the slot of the list.
 */
const nodes = useSlotNodes()

/**
 * Cards of the list.
 */
const cards = computed(() => nodes.value.filter(isComponent))

/**
 * Cards without emphasis, the only ones that can lead anywhere.
 */
const plainCards = computed(() => cards.value.filter((card) => !isPropOn(card, 'emphasis')))

warnWhen(
  () => cards.value.length < 2 || cards.value.length > 6,
  'A card list holds two to six cards.',
)
warnWhen(
  () => isPropMixed(cards.value, 'emphasis'),
  'Either every card of a list has `emphasis` or none.',
)
warnWhen(
  () => isPropMixed(plainCards.value, 'to'),
  'Either every card of a list has a `to` or none.',
)
warnWhen(
  () => isPropMixed(plainCards.value, 'image'),
  'Either every card of a list has an `image` or none.',
)
warnWhen(() => joined && plainCards.value.length > 0, 'Only cards with `emphasis` can be `joined`.')
</script>

<template>
  <ul class="card-list" :class="{ 'card-list-joined': joined }" role="list">
    <SlotNodes :nodes :attributes-of="() => ({})" />
  </ul>
</template>
