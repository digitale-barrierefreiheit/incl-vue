<script setup lang="ts">
/**
 * Notice: tells people what they need to know now, such as the result of an action. Its type shows in
 * color, symbol and word. After an action it comes into view by itself. It never closes by itself,
 * because people read at their own pace; when it closes, it gives the focus back.
 */
import { computed, ref, useTemplateRef, watch } from 'vue'
import { warnWhen } from '../shared/developer-warnings.ts'
import type { HeadingLevel } from '../shared/heading.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { Paragraphs } from '../shared/Paragraphs.ts'
import { useFocusReturn } from './focus-return.ts'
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
  unprompted = false,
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
    /**
     * Whether the notice appears by itself, for example because the connection is lost, and not
     * because people have done something. The page then stays where it is.
     *
     * @default false
     */
    unprompted?: boolean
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

/**
 * Whether the notice has opened while it was on the page.
 */
const hasOpened = ref(false)

watch(open, (isOpen) => {
  hasOpened.value ||= isOpen
})

useFocusReturn(notice, open)

useNoticeReveal({
  element: notice,
  isOpen: open,
  title: () => title,
  isLive: () => live !== 'off',
  isUnprompted: () => unprompted,
})

warnWhen(
  () => hasOpened.value && live === 'off',
  'A notice that opens needs `live`, so that screen readers read it out.',
)
</script>

<template>
  <LiveRegion :live>
    <div v-if="open" ref="notice" class="notice" :class="`notice-${type}`">
      <NoticeHeading
        v-if="title && headingLevel"
        :key="title"
        :label="typeLabel"
        :title
        :heading-level
      />
      <template v-else>
        <p class="notice-label">{{ typeLabel }}</p>
        <p v-if="title" :key="title" class="notice-title">{{ title }}</p>
      </template>
      <Paragraphs><slot /></Paragraphs>
      <div v-if="slots.actions" class="actions"><slot name="actions" /></div>
    </div>
  </LiveRegion>
</template>
