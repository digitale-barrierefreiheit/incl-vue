<script setup lang="ts">
/**
 * Names of the toolbars of a ribbon: a row of tabs, of which one is open. The Tab key stops only there.
 */
import { deriveNameId, type NamedPart } from '../shared/named-parts.ts'
import { findTabByKey } from '../shared/tab-keys.ts'

const { label, toolbars, openId } = defineProps<{
  /** What people do with the buttons, for screen readers. */
  label: string
  /** Toolbars with their names. */
  toolbars: NamedPart[]
  /** Id of the open toolbar. */
  openId: string | undefined
}>()

const emit = defineEmits<{
  /** Someone opens a toolbar, with a click or with a key. */
  open: [id: string]
}>()

/**
 * Opens a toolbar with a key. While people hold it, the key counts once, because the ribbon would flicker.
 *
 * @param press - Key on a tab.
 * @param position - Place of the tab in the row.
 */
function openByKey(press: KeyboardEvent, position: number): void {
  const chosen = findTabByKey(press, position, toolbars.length)
  if (chosen === undefined) return
  press.preventDefault()
  if (!press.repeat) emit('open', toolbars[chosen]!.id)
}
</script>

<template>
  <div class="ribbon-tabs" role="tablist" :aria-label="label">
    <button
      v-for="({ id, name }, position) in toolbars"
      :id="deriveNameId(id)"
      :key="id"
      type="button"
      class="ribbon-tab"
      role="tab"
      :aria-controls="id"
      :aria-selected="id === openId"
      :tabindex="id === openId ? undefined : -1"
      :data-words="name"
      @click="emit('open', id)"
      @keydown="openByKey($event, position)"
    >
      {{ name }}
    </button>
  </div>
</template>
