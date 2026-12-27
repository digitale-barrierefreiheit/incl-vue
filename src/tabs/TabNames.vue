<script setup lang="ts">
/**
 * Names of the sections: a row of tabs where they have room beside each other, otherwise links above all
 * sections.
 */
import DestinationLink from '../links/DestinationLink.vue'
import { deriveNameId, type NamedPart } from '../shared/named-parts.ts'
import { findTabByKey } from '../shared/tab-keys.ts'

const { label, sections, areTabs, openId } = defineProps<{
  /** What people choose, for screen readers. */
  label: string
  /** Sections with their names. */
  sections: NamedPart[]
  /** Whether the names have room beside each other. */
  areTabs: boolean
  /** Id of the open section. */
  openId: string | undefined
}>()

const emit = defineEmits<{
  /** Someone chooses a section, with a click or with a key. */
  choose: [id: string]
}>()

/**
 * Describes a tab for screen readers. Only the one of the open section takes part in the way of the Tab key.
 *
 * @param id - Id of the section.
 * @returns The attributes, or none for a link.
 */
function describeTab(id: string): Record<string, unknown> {
  if (!areTabs) return {}
  const isOpen = id === openId
  return {
    role: 'tab',
    'aria-controls': id,
    'aria-selected': isOpen,
    tabindex: isOpen ? 0 : -1,
  }
}

/**
 * Chooses a section with a click, unless the browser shall open it in another tab or window of its own.
 *
 * @param click - Click on a name.
 * @param id - Id of the section.
 */
function chooseByClick(click: MouseEvent, id: string): void {
  const { ctrlKey, metaKey, shiftKey, altKey } = click
  if (!areTabs || ctrlKey || metaKey || shiftKey || altKey) return
  click.preventDefault()
  emit('choose', id)
}

/**
 * Chooses a section with a key. While people hold it, the key counts once, because pictures in the sections
 * could flash.
 *
 * @param press - Key on a name.
 * @param position - Place of the name in the row.
 */
function chooseByKey(press: KeyboardEvent, position: number): void {
  const chosen = areTabs ? findTabByKey(press, position, sections.length) : undefined
  if (chosen === undefined) return
  press.preventDefault()
  if (!press.repeat) emit('choose', sections[chosen]!.id)
}
</script>

<template>
  <ul class="tabs-list" :role="areTabs ? 'tablist' : 'list'" :aria-label="label">
    <li v-for="({ id, name }, position) in sections" :key="id" :role="areTabs ? 'none' : undefined">
      <DestinationLink
        :id="deriveNameId(id)"
        class="tab"
        :to="`#${id}`"
        :data-words="name"
        v-bind="describeTab(id)"
        @click.capture="chooseByClick($event, id)"
        @keydown="chooseByKey($event, position)"
      >
        {{ name }}
      </DestinationLink>
    </li>
  </ul>
</template>
