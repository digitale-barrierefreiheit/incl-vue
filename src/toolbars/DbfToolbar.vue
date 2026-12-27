<script setup lang="ts">
/**
 * Toolbar: at least three buttons that all act on the same content, which stands right below. In a text editor the
 * focus stays in the text while people use them.
 */
import { useTemplateRef } from 'vue'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { useButtonBar } from './use-button-bar.ts'

const {
  label,
  look = 'separate',
  labels = 'both',
} = defineProps<
  ElementAttributes & {
    /** Name of the toolbar for screen readers: what its buttons do or on what they act. */
    label: string
    /**
     * How the buttons stand together: each with its own frame, those of a group in a block, or all in one frame.
     *
     * @default 'separate'
     */
    look?: 'separate' | 'in-blocks' | 'in-frame'
    /**
     * What the buttons show: words and symbols, words alone, or symbols alone, each with a tooltip. A button whose
     * symbol not everyone knows keeps its word then.
     *
     * @default 'both'
     */
    labels?: 'both' | 'words' | 'symbols'
  }
>()

/**
 * Sentence for screen readers about what has changed after „Rückgängig“ or „Wiederholen“. The toolbar takes it over and
 * empties the model.
 */
const status = defineModel<string>('status', { default: '' })

defineSlots<{
  /** Groups of buttons, and at last a segmented button if the toolbar needs one. */
  default(): unknown
}>()

/**
 * Element of the toolbar.
 */
const toolbar = useTemplateRef<HTMLElement>('toolbar')

/**
 * What screen readers read out.
 */
const words = useButtonBar(toolbar, status, { labels: () => labels, isInRibbon: false })
</script>

<template>
  <div
    ref="toolbar"
    class="toolbar"
    :class="look !== 'separate' && `toolbar-${look}`"
    role="group"
    :aria-label="label"
  >
    <slot />
    <p class="visually-hidden" role="status">{{ words }}</p>
  </div>
</template>
