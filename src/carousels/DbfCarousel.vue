<script setup lang="ts">
/**
 * Carousel: several pictures or cards that people look at one after the other in the same place, such as photos of a
 * party or the slides of a talk. Nothing moves by itself.
 */
import { computed, onMounted, shallowRef, useTemplateRef } from 'vue'
import DbfCard from '../cards/DbfCard.vue'
import { warnWhen } from '../shared/developer-warnings.ts'
import { ignoreHeldEnter } from '../shared/held-key.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { isPropMixed, isPropOn } from '../shared/node-props.ts'
import { isComponent } from '../shared/slot-nodes.ts'
import { SlotNodes } from '../shared/SlotNodes.ts'
import { useSlotNodes } from '../shared/use-slot-nodes.ts'
import CarouselControls from './CarouselControls.vue'
import { useEnlargedPage } from './enlarged-page.ts'
import { useItemsInView } from './items-in-view.ts'
import { countPictures } from './later-pictures.ts'
import { findFormat, readFormat } from './picture-format.ts'
import { useSteps } from './steps.ts'

const {
  label,
  itemLabel = 'Bild',
  previousLabel = 'Voriges Bild',
  nextLabel = 'Nächstes Bild',
  words = false,
  arrowsBeside = false,
} = defineProps<
  ElementAttributes & {
    /** Name of the carousel for screen readers, which says what it shows. */
    label: string
    /**
     * Word before the number of an item, such as „Folie“ in „Folie 7 von 13“.
     *
     * @default 'Bild'
     */
    itemLabel?: string
    /**
     * Name of the button that leads back.
     *
     * @default 'Voriges Bild'
     */
    previousLabel?: string
    /**
     * Name of the button that leads on.
     *
     * @default 'Nächstes Bild'
     */
    nextLabel?: string
    /**
     * Whether both buttons show their names, with the number beside them. For more than seven pictures, and for
     * pictures with words.
     *
     * @default false
     */
    words?: boolean
    /**
     * Whether the arrows stand beside the pictures instead of on them. Beside cards they always do.
     *
     * @default false
     */
    arrowsBeside?: boolean
  }
>()

defineSlots<{
  /** Three to seven pictures, each in a `DbfCarouselItem`, or cards without emphasis. With `words` also more pictures. */
  default(): unknown
}>()

/**
 * Smallest number of items.
 */
const FEWEST_ITEMS = 3

/**
 * Largest number of items, apart from pictures with a number instead of dots.
 */
const MOST_ITEMS = 7

/**
 * The list, which scrolls.
 */
const list = useTemplateRef<HTMLElement>('list')

/**
 * What stands in the carousel.
 */
const nodes = useSlotNodes()

/**
 * The pictures or cards.
 */
const contents = computed(() => nodes.value.filter(isComponent))

/**
 * The cards among them.
 */
const cards = computed(() => contents.value.filter(({ type }) => type === DbfCard))

/**
 * What people see of the items.
 */
const view = useItemsInView(list, () => contents.value.length)

/**
 * The parts of it that the page shows.
 */
const { items, total, front, inView, follow } = view

/**
 * Steps from one item to another one, and what screen readers say about them.
 */
const { number, words: spokenWords, goBy, goByKey } = useSteps(view, () => itemLabel)

/**
 * Format of all pictures: width divided by height.
 */
const format = computed(() => readFormat(nodes.value) ?? findFormat(items.value ?? []))

/**
 * Whether someone has enlarged the page with two fingers. One finger then moves the page, and not the list.
 */
const isEnlarged = useEnlargedPage()

/**
 * Whether the scripts have arrived. Until then the CSS hides everything that needs them.
 */
const hasScript = shallowRef(false)

/**
 * Makes a picture or a card an item of the list.
 *
 * @returns The attributes of every item.
 */
function describeItem(): Record<string, unknown> {
  return { class: 'carousel-item' }
}

onMounted(() => {
  hasScript.value = true
})

countPictures()

warnWhen(
  () =>
    contents.value.length < FEWEST_ITEMS ||
    (contents.value.length > MOST_ITEMS && !(words && cards.value.length === 0)),
  'A carousel holds three to seven items. Only pictures may be more, together with `words`.',
)
warnWhen(
  () => cards.value.some((card) => isPropOn(card, 'emphasis')),
  'A carousel holds only cards without `emphasis`.',
)
warnWhen(
  () => isPropMixed(cards.value, 'to'),
  'Either every card of a carousel has a `to` or none.',
)
</script>

<template>
  <div
    class="carousel"
    :class="{ 'carousel-with-words': words, 'carousel-arrows-beside': arrowsBeside && !words }"
    role="group"
    :aria-label="label"
    :data-item-label="itemLabel"
    :data-has-script="hasScript ? '' : undefined"
    :data-enlarged="isEnlarged ? '' : undefined"
    :style="{ '--dbf-carousel-format': format }"
    @keydown="ignoreHeldEnter"
  >
    <ul
      ref="list"
      class="carousel-list"
      role="list"
      :tabindex="inView < total ? 0 : -1"
      @keydown.self="goByKey"
      @scroll="follow"
    >
      <SlotNodes :nodes :attributes-of="describeItem" />
    </ul>
    <CarouselControls
      :previous-label
      :next-label
      :words
      :number
      :front
      :in-view
      :total
      @step="goBy"
    />
    <p class="visually-hidden" role="status">{{ spokenWords }}</p>
  </div>
</template>
