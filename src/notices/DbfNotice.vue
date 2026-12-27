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
import { useEntryReplacement } from './entry-replacement.ts'
import { useFocusReturn } from './focus-return.ts'
import { LiveRegion, type Liveness } from './LiveRegion.ts'
import { isInNoticeRegion } from './notice-region.ts'
import { useNoticeReveal } from './notice-reveal.ts'
import { TYPE_LABELS, type NoticeType } from './notice-types.ts'
import NoticeHeading from './NoticeHeading.vue'

defineOptions({ inheritAttrs: false })

const {
  type,
  title,
  label,
  headingLevel,
  live = 'off',
  unprompted = false,
  takesFocus = false,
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
    /**
     * Whether the notice stands in the place of an entry that people have deleted. Its title gets the
     * focus as soon as it appears, also with `v-if`, unless people have moved the focus somewhere else.
     * Only with a `title` and a `headingLevel`.
     *
     * @default false
     */
    takesFocus?: boolean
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
 * Whether the notice stands in the region of another component, such as a dialog.
 */
const isInRegion = isInNoticeRegion()

/**
 * Whether the notice has opened while it was on the page.
 */
const hasOpened = ref(false)

watch(open, (isOpen) => {
  hasOpened.value ||= isOpen
})

useFocusReturn(notice, open)

/**
 * What only screen readers say about a notice in the place of an entry.
 */
const announcement = useEntryReplacement(notice, () => takesFocus)

useNoticeReveal({
  element: notice,
  isOpen: open,
  title: () => title,
  isLive: () => isInRegion || live !== 'off',
  isUnprompted: () => unprompted,
  isResult: () => isInRegion || takesFocus,
})

warnWhen(
  () => hasOpened.value && live === 'off' && !takesFocus && !isInRegion,
  'A notice that opens needs `live` or `takesFocus`, so that screen readers read it out.',
)
warnWhen(
  () => takesFocus && !(title && headingLevel),
  'A notice that takes the focus needs a `title` and a `headingLevel`.',
)
</script>

<template>
  <LiveRegion v-bind="$attrs" :live="isInRegion ? 'off' : live">
    <div v-if="open" ref="notice" class="notice" :class="`notice-${type}`">
      <NoticeHeading
        v-if="title && headingLevel"
        :key="title"
        :label="typeLabel"
        :title
        :heading-level
        :takes-focus
      />
      <template v-else>
        <p class="notice-label">{{ typeLabel }}</p>
        <p v-if="title" :key="title" class="notice-title">{{ title }}</p>
      </template>
      <Paragraphs><slot /></Paragraphs>
      <div v-if="slots.actions" class="actions"><slot name="actions" /></div>
    </div>
  </LiveRegion>
  <p v-if="takesFocus" class="visually-hidden" role="status">{{ announcement }}</p>
</template>
