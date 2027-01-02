<script setup lang="ts">
/**
 * Area of an app: a link in the column of its frame, with a symbol before the name. It finds out itself whether someone is
 * in the area, unless the app says so.
 */
import DbfNavigationLink from '../navigation/DbfNavigationLink.vue'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { TrimmedWords } from '../shared/TrimmedWords.ts'
import { useAreaSymbols } from './area-symbols.ts'

const { to, icon, current } = defineProps<
  ElementAttributes & {
    /** First page of the area. */
    to: string
    /** Name of the symbol, another one for each area. A small app, which has no column, leaves it out. */
    icon: string
    /**
     * Why the area is the current one: it is the page itself, or the page lies in it. With `none` it never is. Without it,
     * the area finds that out itself.
     */
    current?: 'page' | 'area' | 'none'
  }
>()

defineSlots<{
  /** Name of the area. Where something waits there, a badge with the number follows at once. */
  default(): unknown
}>()

/**
 * Whether the area shows its symbol.
 */
const hasSymbol = useAreaSymbols()
</script>

<template>
  <DbfNavigationLink :to :current>
    <template v-if="hasSymbol">
      <span :class="`icon icon-${icon}`" aria-hidden="true"></span>
      <span class="app-area-name">
        <TrimmedWords><slot /></TrimmedWords>
      </span>
    </template>
    <slot v-else />
  </DbfNavigationLink>
</template>
