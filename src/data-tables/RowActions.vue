<script setup lang="ts">
/**
 * What people can do with the chosen rows of a data table: a message if nothing is chosen, the buttons, and how many
 * rows are chosen.
 */
import { computed, useId, useTemplateRef } from 'vue'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import type { DbfNouns } from '../shared/nouns.ts'
import DbfToolbar from '../toolbars/DbfToolbar.vue'
import DbfToolbarGroup from '../toolbars/DbfToolbarGroup.vue'
import { groupActions } from './action-groups.ts'
import ActionButton from './ActionButton.vue'
import { useChoiceError } from './choice-error.ts'
import ChosenCount from './ChosenCount.vue'
import type { DbfDataTableAction, DbfDataTableRecord } from './contents.ts'
import { nameActions } from './table-words.ts'

const { actions, toolbar, nouns, chosenCount, records, noneChosen } = defineProps<
  ElementAttributes & {
    /** What people can do. */
    actions: DbfDataTableAction[]
    /** Look of the toolbar in which the buttons stand, or none if they stand alone. */
    toolbar?: 'separate' | 'in-blocks' | 'in-frame'
    /** What the records are called. */
    nouns: DbfNouns
    /** How many rows are chosen. */
    chosenCount: number
    /** Records that people can choose. */
    records: DbfDataTableRecord[]
    /** What is missing if people press a button and nothing is chosen. */
    noneChosen?: string
  }
>()

const emit = defineEmits<{
  /** Someone wants to do something with the chosen rows. */
  act: [name: string]
}>()

/**
 * Element around the actions.
 */
const element = useTemplateRef<HTMLElement>('element')

/**
 * Attributes of the number of chosen rows, to which every button refers.
 */
const count = computed(() => ({
  id: countId,
  count: chosenCount,
  rowCount: records.length,
  nouns,
}))

/**
 * Id of the number of chosen rows.
 */
const countId = useId()

/**
 * Message about a missing choice.
 */
const { state, occasion, show } = useChoiceError(
  () => element.value!,
  () => chosenCount > 0,
  () => records,
)

/**
 * Lets the app do something with the chosen rows, or says that nothing is chosen.
 *
 * @param name - Name of the action.
 * @param event - Click on its button.
 */
function press(name: string, event: MouseEvent): void {
  event.preventDefault()
  if (chosenCount > 0) emit('act', name)
  else void show(event.currentTarget as HTMLElement)
}
</script>

<template>
  <div ref="element" class="data-table-actions" tabindex="-1">
    <div aria-live="assertive">
      <p
        v-if="noneChosen && state !== 'absent'"
        :key="occasion"
        class="field-error"
        :style="{ visibility: state === 'hidden' ? 'hidden' : undefined }"
      >
        Fehler: {{ noneChosen }}
      </p>
    </div>
    <DbfToolbar v-if="toolbar" :label="nameActions(nouns)" :look="toolbar">
      <DbfToolbarGroup v-for="group in groupActions(actions)" :key="group[0]?.name">
        <ActionButton
          v-for="action in group"
          :key="action.name"
          :action
          :aria-describedby="countId"
          @click="press(action.name, $event)"
        />
      </DbfToolbarGroup>
      <ChosenCount v-bind="count" />
    </DbfToolbar>
    <template v-else>
      <ActionButton
        v-for="(action, position) in actions"
        :key="action.name"
        :action
        :is-filled="position === 0 && chosenCount > 0"
        :aria-describedby="countId"
        @click="press(action.name, $event)"
      />
      <ChosenCount v-bind="count" />
    </template>
  </div>
</template>
