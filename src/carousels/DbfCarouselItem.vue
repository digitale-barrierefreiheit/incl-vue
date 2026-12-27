<script setup lang="ts">
/**
 * Picture in a carousel, with a caption where it says more than the picture. The carousel makes it an item of its list,
 * as it does with a card.
 */
import type { VNode } from 'vue'
import { warnWhen } from '../shared/developer-warnings.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { hasProp } from '../shared/node-props.ts'
import { SlotNodes } from '../shared/SlotNodes.ts'
import { useSlotNodes } from '../shared/use-slot-nodes.ts'
import { isLaterPicture } from './later-pictures.ts'

const { caption } = defineProps<
  ElementAttributes & {
    /** Caption of the picture. */
    caption?: string
  }
>()

defineSlots<{
  /** An `<img>` with `alt`, `width` and `height`. */
  default(): unknown
  /** Caption that holds more than text, such as a link. It takes the place of the prop `caption`. */
  caption?(): unknown
}>()

/**
 * The picture.
 */
const nodes = useSlotNodes()

/**
 * Whether the browser may load the picture later.
 */
const isLater = isLaterPicture()

/**
 * Lets the browser load a picture later that people do not see at the start, unless the app has said itself how it loads.
 *
 * @param picture - Node of the picture.
 * @returns Attributes for the picture.
 */
function loadLater(picture: VNode): Record<string, unknown> {
  return isLater && !hasProp(picture, 'loading') ? { loading: 'lazy' } : {}
}

/**
 * Tells whether a picture lacks what people or the carousel need to know about it. Nobody knows that of a component of
 * the app.
 *
 * @param picture - Node of the picture.
 * @returns Whether something is missing.
 */
function isIncomplete({ type, props }: VNode): boolean {
  return type === 'img' && !(props?.alt && props.width && props.height)
}

warnWhen(
  () => nodes.value.some(isIncomplete),
  'A picture in a carousel needs an `alt`, a `width` and a `height`.',
)
</script>

<template>
  <li>
    <figure v-if="caption || $slots.caption">
      <SlotNodes :nodes :attributes-of="loadLater" />
      <figcaption>
        <slot name="caption">{{ caption }}</slot>
      </figcaption>
    </figure>
    <SlotNodes v-else :nodes :attributes-of="loadLater" />
  </li>
</template>
