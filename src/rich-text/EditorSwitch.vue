<script setup lang="ts">
/**
 * Switch in the toolbar of the editor, such as „Fett“. It shows whether something is on where the caret stands.
 */
import { computed } from 'vue'
import DbfToggleButton from '../choices/DbfToggleButton.vue'
import { BUTTONS, type ButtonLabels, type ButtonStates, type TextSwitch } from './buttons.ts'

const { name, labels, states } = defineProps<{
  /** What the switch stands for. */
  name: TextSwitch
  /** What the buttons of the toolbar show. */
  labels: ButtonLabels
  /** Which buttons are on, and which can do nothing now. */
  states: ButtonStates
}>()

const emit = defineEmits<{
  /** Someone switches it on or off. */
  press: []
}>()

/**
 * Word, symbol and reason of the switch.
 */
const button = computed(() => BUTTONS[name])

/**
 * Whether the switch is on.
 */
const isOn = computed(() => states.on.includes(name))

/**
 * Lets the switch show what holds for the text now. The browser has turned it over by itself, but a change can also do
 * something else. The toolbar tells screen readers what the switch shows right after this.
 *
 * @param change - Change that the browser reports.
 */
function showState({ target }: Event): void {
  ;(target as HTMLInputElement).checked = isOn.value
}
</script>

<template>
  <DbfToggleButton
    :model-value="isOn"
    :data-command="name"
    :icon="button.icon"
    :hide-check-mark="labels === 'words' || !button.icon"
    :disabled="states.gray.includes(name)"
    :hint="button.disabledReason"
    @update:model-value="emit('press')"
    @change="showState"
  >
    {{ button.word }}
  </DbfToggleButton>
</template>
