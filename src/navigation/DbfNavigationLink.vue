<script setup lang="ts">
/**
 * Link of a navigation. It finds out itself whether it is the current one, unless the app says so.
 */
import DbfLink from '../links/DbfLink.vue'
import { useCurrentMark } from '../shared/current-link.ts'
import type { CurrentMark } from '../shared/destination.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { useEntryAttributes } from './also-in-menu.ts'
import { useAreaCheck } from './marked-area.ts'

defineOptions({ inheritAttrs: false })

const {
  to,
  current,
  signInRequired = false,
} = defineProps<
  ElementAttributes & {
    /** Destination: a path, an address or a section of the page, such as `#inhalt`. */
    to: string
    /**
     * Why the link is the current one: it leads to the page itself, to the area in which the page lies, or
     * to the section that someone is reading. With `none` it never is. Without it, the link finds that out
     * itself.
     */
    current?: 'page' | 'area' | 'section' | 'none'
    /**
     * Whether the destination opens only after signing in. The link then shows a lock.
     *
     * @default false
     */
    signInRequired?: boolean
  }
>()

defineSlots<{
  /** Words of the link. */
  default(): unknown
  /** Links one level below. */
  children?(): unknown
}>()

/**
 * What screen readers read out, by the mark of the link.
 */
const ARIA_CURRENT: Record<CurrentMark, 'page' | 'true' | 'location'> = {
  page: 'page',
  area: 'true',
  section: 'location',
}

/**
 * Tells whether the link may be marked as the area in which a page lies.
 */
const isArea = useAreaCheck()

/**
 * Mark of the link if it is the current one.
 */
const mark = useCurrentMark(() => ({ to, current, isPageOnly: !isArea(to) }))

/**
 * Attributes of an entry that stands in the menu, too.
 */
const entryAttributes = useEntryAttributes()
</script>

<template>
  <li v-bind="entryAttributes">
    <DbfLink :to :sign-in-required :aria-current="mark && ARIA_CURRENT[mark]" v-bind="$attrs">
      <slot />
    </DbfLink>
    <ul v-if="$slots.children" class="navigation-list">
      <slot name="children" />
    </ul>
  </li>
</template>
