<script setup lang="ts">
/**
 * Code field: one input for a code of digits that people copy from a letter or a message. It shows the digits in groups,
 * as they stand there, and takes every way of writing them.
 */
import { computed, onMounted, ref, useTemplateRef } from 'vue'
import type { ControlAttributes } from '../shared/native-attributes.ts'
import { useUnreportedText } from '../shared/unreported-text.ts'
import { countCharacters, readCode, showGroups } from './code-groups.ts'
import { isFilledIn, writeInGroups } from './code-writing.ts'
import LabeledField from './LabeledField.vue'

defineOptions({ inheritAttrs: false })

const {
  label,
  hint,
  error,
  asPageTitle = false,
  digits,
  groupSize = 4,
  autocomplete = 'off',
} = defineProps<
  ControlAttributes & {
    /** Name of the code as it stands in the letter, such as „Code“. */
    label: string
    /** Where the code stands and how many digits it has. */
    hint?: string
    /** What is wrong with the code and how to correct it, without the word “Fehler:”. */
    error?: string
    /**
     * Whether the label is the title of the page. Only on a page that asks nothing else.
     *
     * @default false
     */
    asPageTitle?: boolean
    /** Number of digits in the code. It decides how wide the field is. */
    digits: number
    /**
     * Number of digits in a group.
     *
     * @default 4
     */
    groupSize?: number
    /**
     * Whether the browser may propose the code. It can with `one-time-code`, for a code from a message or an app.
     *
     * @default 'off'
     */
    autocomplete?: 'off' | 'one-time-code'
  }
>()

/**
 * The code without spaces, dashes, periods and slashes. Anything else that people have written is in it, too.
 */
const code = defineModel<string>({ required: true })

/**
 * Groups for which the field needs no attribute.
 */
const USUAL_GROUP_SIZE = 4

/**
 * Input of the field.
 */
const input = useTemplateRef<HTMLInputElement>('input')

/**
 * What people have written, with their own gaps.
 */
const ownText = ref('')

/**
 * Text in the field: what people have written, or the code of the app in groups.
 */
const text = computed({
  get: () =>
    readCode(ownText.value) === code.value ? ownText.value : showGroups(code.value, groupSize),
  set: (newText) => {
    ownText.value = newText
    code.value = readCode(newText)
  },
})

/**
 * Shows what stands in the field in groups. A program may have written it without telling anyone, or the same code once
 * more, in which Vue sees no change.
 */
function regroup(): void {
  const field = input.value!
  field.value = showGroups(field.value, groupSize)
  text.value = field.value
}

/**
 * Tells whether people are in the field, also while they look into another window.
 *
 * @returns Whether the field has the focus.
 */
function isInUse(): boolean {
  return document.activeElement === input.value
}

useUnreportedText(input, text)
onMounted(() => {
  if (!isInUse()) regroup()
})
</script>

<template>
  <LabeledField v-bind="$attrs" :label :hint :error :as-page-title>
    <template #default="control">
      <div class="field-code">
        <input
          v-bind="control"
          ref="input"
          v-model="text"
          class="field-input"
          :size="countCharacters(digits, groupSize)"
          :data-group="groupSize === USUAL_GROUP_SIZE ? undefined : groupSize"
          inputmode="numeric"
          :autocomplete
          spellcheck="false"
          @beforeinput="writeInGroups($event as InputEvent, groupSize)"
          @input="isFilledIn($event) && regroup()"
          @focusout="isInUse() || regroup()"
        />
      </div>
    </template>
  </LabeledField>
</template>
