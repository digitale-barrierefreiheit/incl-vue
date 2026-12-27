<script setup lang="ts">
/**
 * Ribbon: many buttons above a text, in two to four toolbars of which one is open. Only for programs in which people work
 * often and for a long time, and for more buttons than a toolbar has room for. It stands right before the text, in the
 * same element.
 */
import { computed, useTemplateRef, watch, type Ref } from 'vue'
import { warnWhen } from '../shared/developer-warnings.ts'
import { deriveNameId, listNamedParts } from '../shared/named-parts.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { useSlotNodes } from '../shared/use-slot-nodes.ts'
import { shareRibbonToolbars } from './ribbon-toolbars.ts'
import RibbonTabNames from './RibbonTabNames.vue'
import { useButtonBar } from './use-button-bar.ts'
import { useWaysToText } from './ways-to-text.ts'

const {
  label,
  contentId,
  look = 'separate',
  labels = 'both',
  skipLabel = 'Zum Text springen',
} = defineProps<
  ElementAttributes & {
    /** Name of the ribbon for screen readers: what people do with its buttons. */
    label: string
    /**
     * Id of the text on which the buttons act. It stands on the element that takes the focus, not on one around it. The
     * link, the Escape key and Alt+F10 lead there.
     */
    contentId: string
    /**
     * How the buttons of all toolbars stand together: each with its own frame, or those of a group in a block.
     *
     * @default 'separate'
     */
    look?: 'separate' | 'in-blocks'
    /**
     * What the buttons of all toolbars show: words and symbols, words alone, or symbols alone, each with a tooltip. A
     * button whose symbol not everyone knows keeps its word then.
     *
     * @default 'both'
     */
    labels?: 'both' | 'words' | 'symbols'
    /**
     * Words of the link that leads past all buttons into the text.
     *
     * @default 'Zum Text springen'
     */
    skipLabel?: string
  }
>()

/**
 * Id of the open toolbar, first that of the first one. Without a model, the ribbon itself remembers it.
 */
const openTab: Ref<string | undefined> = defineModel<string>({ default: undefined as never })

/**
 * Sentence for screen readers about what has changed after „Rückgängig“ or „Wiederholen“. The ribbon takes it over and
 * empties the model.
 */
const status = defineModel<string>('status', { default: '' })

defineSlots<{
  /** Two to four tabs. */
  default(): unknown
}>()

/**
 * Smallest number of tabs.
 */
const FEWEST_TABS = 2

/**
 * Largest number of tabs.
 */
const MOST_TABS = 4

/**
 * Element of the ribbon.
 */
const ribbon = useTemplateRef<HTMLElement>('ribbon')

/**
 * What stands in the ribbon.
 */
const content = useSlotNodes()

/**
 * The toolbars with their names.
 */
const toolbars = computed(() => listNamedParts(content.value))

/**
 * Id of the open toolbar, if there is one.
 */
const openId = computed(
  () => (toolbars.value.find(({ id }) => id === openTab.value) ?? toolbars.value[0])?.id,
)

/**
 * What screen readers read out.
 */
const words = useButtonBar(ribbon, status, { labels: () => labels, isInRibbon: true })

/**
 * Leads into the text.
 */
const goToText = useWaysToText(ribbon, () => document.getElementById(contentId))

shareRibbonToolbars({ openId, look: () => look })

/**
 * Gives the focus to the tab that opens if it is in the ribbon. It would be lost with the toolbar that closes.
 *
 * @param id - Id of the toolbar that opens.
 */
function keepFocus(id: string | undefined): void {
  if (!id || !ribbon.value!.contains(document.activeElement)) return
  document.getElementById(deriveNameId(id))?.focus()
}

watch(openId, keepFocus)

warnWhen(
  () => toolbars.value.length < FEWEST_TABS || toolbars.value.length > MOST_TABS,
  'A ribbon has two to four tabs. Use a toolbar if all buttons have room there.',
)
warnWhen(
  () => new Set(toolbars.value.map(({ id }) => id)).size < toolbars.value.length,
  'Every tab of a ribbon needs an `id` of its own.',
)
</script>

<template>
  <div ref="ribbon" class="ribbon">
    <a class="toolbar-skip" :href="`#${contentId}`" @click.prevent="goToText">{{ skipLabel }}</a>
    <RibbonTabNames :label :toolbars :open-id @open="openTab = $event" />
    <slot />
    <p class="visually-hidden" role="status">{{ words }}</p>
  </div>
</template>
