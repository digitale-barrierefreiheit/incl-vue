<script setup lang="ts">
/**
 * Toolbar above the text of the editor.
 */
import { isByPointer } from '../shared/second-press.ts'
import DbfToolbar from '../toolbars/DbfToolbar.vue'
import DbfToolbarButton from '../toolbars/DbfToolbarButton.vue'
import DbfToolbarGroup from '../toolbars/DbfToolbarGroup.vue'
import {
  BUTTONS,
  LISTS,
  type ButtonLabels,
  type ButtonStates,
  type TextCommand,
  type TextSwitch,
} from './buttons.ts'
import EditorSwitch from './EditorSwitch.vue'

const { textId, styles, look, labels, states } = defineProps<{
  /** Id of the text, to which a link leads past all buttons. */
  textId: string
  /** Switches for paragraphs and words. */
  styles: readonly TextSwitch[]
  /** How the buttons stand together. */
  look: 'separate' | 'in-blocks' | 'in-frame'
  /** What the buttons show. */
  labels: ButtonLabels
  /** Which buttons are on, and which can do nothing now. */
  states: ButtonStates
}>()

/**
 * Sentence for screen readers about what has changed. The toolbar takes it over and empties the model.
 */
const status = defineModel<string>('status', { required: true })

const emit = defineEmits<{
  /** Someone presses a button that changes the text at once. */
  press: [command: TextCommand, isByPointer?: boolean]
  /** Someone wants to change a link. */
  link: []
  /** Someone wants to go to the text. */
  skip: []
}>()

/**
 * Tells why a button can do nothing now.
 *
 * @param command - What the button stands for.
 * @returns The reason, or nothing if the button is available.
 */
function findReason(command: TextCommand): string | undefined {
  return states.gray.includes(command) ? BUTTONS[command].disabledReason : undefined
}
</script>

<template>
  <DbfToolbar v-model:status="status" label="Text gestalten" :look :labels>
    <a class="toolbar-skip" :href="`#${textId}`" @click.prevent="emit('skip')">Zum Text springen</a>
    <DbfToolbarGroup>
      <DbfToolbarButton
        v-for="command in ['undo', 'redo'] as const"
        :key="command"
        :data-command="command"
        :icon="BUTTONS[command].icon"
        :direction="command === 'undo' ? 'backward' : 'forward'"
        :disabled-reason="findReason(command)"
        @click="emit('press', command, isByPointer($event))"
      >
        {{ BUTTONS[command].word }}
      </DbfToolbarButton>
    </DbfToolbarGroup>
    <DbfToolbarGroup>
      <EditorSwitch
        v-for="name in styles"
        :key="name"
        :name
        :labels
        :states
        @press="emit('press', name)"
      />
    </DbfToolbarGroup>
    <DbfToolbarGroup>
      <DbfToolbarButton data-command="link" :icon="BUTTONS.link.icon" @click="emit('link')">
        {{ BUTTONS.link.word }}
      </DbfToolbarButton>
    </DbfToolbarGroup>
    <DbfToolbarGroup>
      <EditorSwitch
        v-for="name in LISTS"
        :key="name"
        :name
        :labels
        :states
        @press="emit('press', name)"
      />
    </DbfToolbarGroup>
  </DbfToolbar>
</template>
