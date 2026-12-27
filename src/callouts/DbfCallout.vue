<script setup lang="ts">
/**
 * Callout: a speech bubble that explains one thing on a page, such as a new function, until people close it. It
 * stands directly before the element that it explains, and is there from the start: something that comes later is a
 * notice.
 */
import { nextTick, useId, useTemplateRef } from 'vue'
import { ignoreSecondPress } from '../shared/second-press.ts'
import { focusText } from '../shared/text-focus.ts'
import { findExplained } from './explained-element.ts'

const { closeLabel = 'Hinweis schließen' } = defineProps<{
  /**
   * Words on the button that closes the callout, such as in another language.
   *
   * @default 'Hinweis schließen'
   */
  closeLabel?: string
}>()

/**
 * Whether the callout is there. The app remembers that people have closed it, for example in a cookie.
 */
const open = defineModel<boolean>('open', { default: true })

defineSlots<{
  /** One or two sentences. */
  default(): unknown
}>()

/**
 * Id of the words, which also describe the button: people who move with the Tab key only come there.
 */
const textId = useId()

/**
 * The speech bubble.
 */
const callout = useTemplateRef<HTMLElement>('callout')

/**
 * Closes the callout and gives the focus to what it has explained, which then moves up under the pointer.
 */
async function close(): Promise<void> {
  const explained = findExplained(callout.value!)
  open.value = false
  await nextTick()
  if (callout.value) return
  ignoreSecondPress()
  focusText(explained)
}
</script>

<template>
  <div v-if="open" ref="callout" class="callout">
    <p :id="textId"><slot /></p>
    <button class="button-quiet" type="button" :aria-describedby="textId" @click="close">
      {{ closeLabel }}
    </button>
  </div>
</template>
