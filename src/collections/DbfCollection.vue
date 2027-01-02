<script setup lang="ts">
/**
 * Collection: a list of entries of one kind, such as posts, events or projects, each of which leads to a page of its
 * own.
 */
import { computed } from 'vue'
import { warnWhen } from '../shared/developer-warnings.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { isPropOn } from '../shared/node-props.ts'
import { isComponent } from '../shared/slot-nodes.ts'
import { useSlotNodes } from '../shared/use-slot-nodes.ts'

const { type = 'text' } = defineProps<
  ElementAttributes & {
    /**
     * What stands before the title of every entry: nothing, a picture or the day of an event.
     *
     * @default 'text'
     */
    type?: 'text' | 'pictures' | 'date'
  }
>()

defineSlots<{
  /** Entries of the list. */
  default(): unknown
}>()

/**
 * Class of a list by what stands before the titles.
 */
const TYPE_CLASSES = {
  text: undefined,
  pictures: 'collection-with-pictures',
  date: 'collection-by-date',
}

/**
 * Everything in the slot of the list.
 */
const nodes = useSlotNodes()

/**
 * Entries of the list.
 */
const entries = computed(() => nodes.value.filter(isComponent))

warnWhen(
  () => type === 'pictures' && !entries.value.every((entry) => isPropOn(entry, 'image')),
  'Every entry of a collection with pictures needs an `image`.',
)
warnWhen(
  () => type === 'date' && !entries.value.every((entry) => isPropOn(entry, 'date')),
  'Every entry of a collection by date needs a `date`.',
)
warnWhen(
  () => entries.value.slice(1).some((entry) => isPropOn(entry, 'large')),
  'Only the first entry of a collection can be `large`.',
)
</script>

<template>
  <ul class="collection" :class="TYPE_CLASSES[type]" role="list">
    <slot />
  </ul>
</template>
