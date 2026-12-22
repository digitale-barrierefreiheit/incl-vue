<script setup lang="ts">
/**
 * Notice: tells people what they need to know now, such as the result of an action. Its type shows in
 * color, symbol and word. It never closes by itself, because people read at their own pace.
 */
import { computed, useTemplateRef } from 'vue'
import type { HeadingLevel } from '../shared/heading.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { Paragraphs } from '../shared/Paragraphs.ts'
import { LiveRegion, type Liveness } from './LiveRegion.ts'
import { useNoticeReveal } from './notice-reveal.ts'
import { TYPE_LABELS, type NoticeType } from './notice-types.ts'
import NoticeHeading from './NoticeHeading.vue'

const {
  type,
  title,
  label,
  headingLevel,
  live = 'off',
} = defineProps<
  ElementAttributes & {
    /** What the notice is about. */
    type: NoticeType
    /** The most important thing in one sentence. */
    title?: string
    /** More precise word than that of the type, such as “Gespeichert” instead of “Erledigt”. */
    label?: string
    /** Level of the title as a heading, for a notice that stands on its own. */
    headingLevel?: HeadingLevel
    /**
     * How screen readers learn that the notice appears. Open and close such a notice with
     * `v-model:open`, never with `v-if`.
     *
     * @default 'off'
     */
    live?: Liveness
  }
>()

/**
 * Whether the notice is visible.
 */
const open = defineModel<boolean>('open', { default: true })

const slots = defineSlots<{
  /** Text of the notice: words, or whole paragraphs and lists. */
  default(): unknown
  /** Buttons or links below the text. */
  actions?(): unknown
}>()

/**
 * Word that names what the notice is about.
 */
const typeLabel = computed(() => label ?? TYPE_LABELS[type])

/**
 * Element of the notice, as long as it is open.
 */
const notice = useTemplateRef<HTMLElement>('notice')

useNoticeReveal(open, notice)
</script>

<template>
  <LiveRegion :live>
    <div v-if="open" ref="notice" class="notice" :class="`notice-${type}`">
      <NoticeHeading v-if="title && headingLevel" :label="typeLabel" :title :heading-level />
      <template v-else>
        <p class="notice-label">{{ typeLabel }}</p>
        <p v-if="title" class="notice-title">{{ title }}</p>
      </template>
      <Paragraphs><slot /></Paragraphs>
      <div v-if="slots.actions" class="actions"><slot name="actions" /></div>
    </div>
  </LiveRegion>
</template>
