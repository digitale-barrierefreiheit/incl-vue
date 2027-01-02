<script setup lang="ts">
/**
 * Dropdown: people choose one of many options from a list that opens on demand. Closed, it shows the
 * option that they have chosen.
 */
import { computed } from 'vue'
import { vEarlyChoices } from '../shared/early-choices.ts'
import type { ControlAttributes } from '../shared/native-attributes.ts'
import LabeledField from './LabeledField.vue'
import type { DbfOption } from './option.ts'
import { chooseOnTab } from './tab-key.ts'

defineOptions({ inheritAttrs: false })

const {
  label,
  options,
  hint,
  error,
  optional = false,
  asPageTitle = false,
  setting = false,
  disabled = false,
} = defineProps<
  ControlAttributes & {
    /** Question that the options answer. */
    label: string
    /** Options in the order of the list. The dropdown puts “Bitte wählen” before them. */
    options: DbfOption[]
    /** Sentence that helps to answer. */
    hint?: string
    /** What is wrong with the answer and how to correct it, without the word “Fehler:”. */
    error?: string
    /**
     * Whether people may leave the question unanswered. The label says so.
     *
     * @default false
     */
    optional?: boolean
    /**
     * Whether the label is the title of the page. Only on a page that asks nothing else.
     *
     * @default false
     */
    asPageTitle?: boolean
    /**
     * Whether the dropdown shows a setting, which always has a value, instead of a question.
     *
     * @default false
     */
    setting?: boolean
    /**
     * Whether the dropdown is not available at the moment. Only with a `hint` that says why.
     *
     * @default false
     */
    disabled?: boolean
  }
>()

/**
 * Value of the chosen option, empty as long as nothing is chosen.
 */
const value = defineModel<string>({ default: '' })

/**
 * First option of a question, which is no answer.
 */
const UNANSWERED: DbfOption = { value: '', label: 'Bitte wählen' }

/**
 * Characters that the dropdown needs besides the words of an option: three for its symbol and two for
 * the wider letter spacing that some people set.
 */
const EXTRA_CHARACTERS = 5

/**
 * Everything that the list shows.
 */
const listedOptions = computed(() => (setting ? options : [UNANSWERED, ...options]))

/**
 * Width in characters at which the dropdown shows its longest option in full.
 */
const size = computed(
  () =>
    Math.max(...listedOptions.value.map((option) => [...option.label].length)) + EXTRA_CHARACTERS,
)
</script>

<template>
  <LabeledField
    v-bind="$attrs"
    :label
    :hint
    :error
    :optional
    :as-page-title
    :setting
    :locked="disabled"
  >
    <template #default="control">
      <div v-early-choices class="field-dropdown">
        <select
          v-bind="control"
          v-model="value"
          class="field-dropdown-control"
          :data-size="size"
          :disabled
          @keydown="chooseOnTab"
        >
          <option
            v-for="option in listedOptions"
            :key="option.value"
            :value="option.value"
            :disabled="option.disabled"
            :selected="option.value === value"
          >
            {{ option.label }}
          </option>
        </select>
      </div>
    </template>
  </LabeledField>
</template>
