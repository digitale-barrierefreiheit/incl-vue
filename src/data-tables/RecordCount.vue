<script setup lang="ts">
/**
 * Visible title of a data table: how many records it shows. As long as filters hide some, a link shows all of them
 * again.
 */
import { nextTick, useTemplateRef, watch } from 'vue'
import DbfLink from '../links/DbfLink.vue'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { focusText } from '../shared/text-focus.ts'

const { words, hasLostChoice, allTo, allLabel } = defineProps<
  ElementAttributes & {
    /** How many records the table shows, or why there are none. */
    words: string
    /** Whether nothing is chosen any more, because people have filtered. */
    hasLostChoice: boolean
    /** Address of the table with all records, as long as it does not show them. */
    allTo?: string
    /** Words of the link to this address. */
    allLabel: string
  }
>()

/**
 * Line with the number.
 */
const count = useTemplateRef<HTMLElement>('count')

/**
 * Keeps the focus here when the link goes away after people have followed it, because all records show now.
 */
async function keepFocus(): Promise<void> {
  const holdsFocus = count.value!.parentElement!.contains(document.activeElement)
  await nextTick()
  if (holdsFocus && !allTo) focusText(count.value!, { preventScroll: true })
}

watch(() => allTo, keepFocus)
</script>

<template>
  <div class="data-table-count">
    <p ref="count" role="status">
      {{ words }}<span v-if="hasLostChoice" class="visually-hidden">, nichts ausgewählt</span>
    </p>
    <DbfLink v-if="allTo" :to="allTo">{{ allLabel }}</DbfLink>
  </div>
</template>
