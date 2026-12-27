<script setup lang="ts">
/**
 * Reason why a button of a toolbar can do nothing for now. It stands right behind the button, which names it as its
 * description. The toolbar shows it once people press the button.
 */
import { useTemplateRef } from 'vue'
import { usePopover } from '../popovers/use-popover.ts'

const { id, reason } = defineProps<{
  /** Id by which the button refers to the reason. */
  id: string
  /** The reason, a short sentence. */
  reason: string
}>()

/**
 * Surface with the reason.
 */
const surface = useTemplateRef<HTMLElement>('surface')

/**
 * Takes care of the surface while it is open.
 */
const followBrowser = usePopover(surface)
</script>

<template>
  <div :id ref="surface" class="popover popover-reason" popover @beforetoggle="followBrowser">
    {{ reason }}
  </div>
</template>
