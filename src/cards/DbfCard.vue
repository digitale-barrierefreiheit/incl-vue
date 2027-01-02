<script setup lang="ts">
/**
 * Card: introduces one of several topics in a few sentences. With a destination the whole card leads
 * there through the link in its title, the only one in the card.
 */
import { computed } from 'vue'
import DbfLink from '../links/DbfLink.vue'
import type { HeadingLevel } from '../shared/heading.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { Paragraphs } from '../shared/Paragraphs.ts'
import type { Picture } from '../shared/picture.ts'

const {
  headingLevel,
  emphasis = false,
  to,
  signInRequired = false,
  image,
} = defineProps<
  ElementAttributes & {
    /** Level of the title, one below the heading above the list. */
    headingLevel: HeadingLevel
    /**
     * Whether the card stands out with a surface in the color of the brand. It then leads nowhere.
     *
     * @default false
     */
    emphasis?: boolean
    /** Destination of a card without emphasis: a path or an address. */
    to?: string
    /**
     * Whether the destination opens only after signing in.
     *
     * @default false
     */
    signInRequired?: boolean
    /** Picture at the top of a card without emphasis. It gets an empty alternative text. */
    image?: Picture
  }
>()

defineSlots<{
  /** Title of the card, without a link. */
  title(): unknown
  /** One to three sentences. */
  default(): unknown
  /** Facts below the text, each in an `<li>`. */
  facts?(): unknown
}>()

/**
 * Destination of the card, if it leads anywhere.
 */
const destination = computed(() => (emphasis ? undefined : to))
</script>

<template>
  <li class="card" :class="emphasis ? 'card-emphasis' : 'card-raised'">
    <img v-if="image && !emphasis" class="card-picture" v-bind="image" alt="" />
    <component :is="`h${headingLevel}`" class="card-title">
      <DbfLink v-if="destination" :to="destination" :sign-in-required>
        <slot name="title" />
      </DbfLink>
      <slot v-else name="title" />
    </component>
    <Paragraphs><slot /></Paragraphs>
    <ul v-if="$slots.facts" class="facts" role="list">
      <slot name="facts" />
    </ul>
  </li>
</template>
