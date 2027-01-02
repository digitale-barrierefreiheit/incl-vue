<script setup lang="ts">
/**
 * Entry of a collection, such as a post, an event or a project. Its title is the only link and leads to a page of its
 * own.
 */
import DbfLink from '../links/DbfLink.vue'
import type { HeadingLevel } from '../shared/heading.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { Paragraphs } from '../shared/Paragraphs.ts'
import type { Picture } from '../shared/picture.ts'
import CalendarDay from './CalendarDay.vue'

const {
  to,
  headingLevel,
  image,
  date,
  large = false,
  signInRequired = false,
} = defineProps<
  ElementAttributes & {
    /** Page to which the title and the picture lead. */
    to: string
    /** Level of the title, one below the heading above the list. */
    headingLevel: HeadingLevel
    /** Picture of an entry in a list with pictures. It gets an empty alternative text. */
    image?: Picture
    /** Day of an entry in a list by date, as the `datetime` of a `<time>` names it. */
    date?: string
    /**
     * Whether the first entry of a list with pictures is large, as the newest one.
     *
     * @default false
     */
    large?: boolean
    /**
     * Whether the destination opens only after signing in.
     *
     * @default false
     */
    signInRequired?: boolean
  }
>()

defineSlots<{
  /** Title without a link, on request with a badge. */
  title(): unknown
  /** The first sentence of the page to which the title leads. */
  default?(): unknown
  /** Facts below the sentence, each in an `<li>`. */
  facts?(): unknown
}>()
</script>

<template>
  <li class="collection-item" :class="{ 'collection-item-large': large }">
    <component :is="`h${headingLevel}`" class="collection-title">
      <DbfLink :to :sign-in-required><slot name="title" /></DbfLink>
    </component>
    <CalendarDay v-if="date" :date />
    <Paragraphs><slot /></Paragraphs>
    <ul v-if="$slots.facts" class="facts" role="list">
      <slot name="facts" />
    </ul>
    <img v-if="image" class="collection-picture" v-bind="image" alt="" />
  </li>
</template>
