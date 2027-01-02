<script setup lang="ts">
/**
 * Line of text in the look that people have given it.
 */
import type { LineLook } from './line-look.ts'

const { look } = defineProps<{
  /** Look of the line. */
  look: LineLook
}>()

defineSlots<{
  /** The text. */
  default(): unknown
}>()

/**
 * Elements around the text, from the outside in.
 */
const elements = computed(() => ({
  line: look.kind === 'heading' ? 'h3' : look.kind === 'list' ? 'li' : 'p',
  weight: look.isBold && look.kind !== 'heading' ? 'strong' : 'span',
  slant: look.isItalic ? 'em' : 'span',
}))
</script>

<template>
  <component :is="look.kind === 'list' ? 'ul' : 'div'">
    <component :is="elements.line">
      <component :is="elements.weight"
        ><component :is="elements.slant"><slot /></component
      ></component>
    </component>
  </component>
</template>
