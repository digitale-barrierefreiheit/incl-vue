<script setup lang="ts">
/**
 * Text field for one line, such as a name, an email address or a postcode. The browser never checks
 * the text: the form does, and says in its own words what is wrong.
 */
import { computed, useTemplateRef } from 'vue'
import type { ControlAttributes } from '../shared/native-attributes.ts'
import { useUnreportedText } from '../shared/unreported-text.ts'
import LabeledField from './LabeledField.vue'

defineOptions({ inheritAttrs: false })

const {
  label,
  hint,
  error,
  optional = false,
  asPageTitle = false,
  readonly = false,
  disabled = false,
  inputmode = 'text',
  size,
} = defineProps<
  ControlAttributes & {
    /** What belongs in the field. */
    label: string
    /** Sentence that helps to answer. */
    hint?: string
    /** What is wrong with the answer and how to correct it, without the word “Fehler:”. */
    error?: string
    /**
     * Whether people may leave the field empty. The label says so.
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
     * Whether people can read the text but not change it here. Only with a `hint` that says why.
     *
     * @default false
     */
    readonly?: boolean
    /**
     * Whether the field is not available at the moment. Only with a `hint` that says why.
     *
     * @default false
     */
    disabled?: boolean
    /**
     * What people type. It chooses the keyboard of a phone.
     *
     * @default 'text'
     */
    inputmode?: 'text' | 'email' | 'tel' | 'url' | 'numeric'
    /** Width in characters, for answers of a known length. */
    size?: number
  }
>()

/**
 * Text in the field.
 */
const value = defineModel<string>({ required: true })

/**
 * Attributes that keep a phone from changing an address while people type it.
 */
const ADDRESS_ATTRIBUTES = {
  autocapitalize: 'none',
  autocorrect: 'off',
  spellcheck: false,
} as const

/**
 * Attributes that fit what people type.
 */
const typingAttributes = computed(() =>
  inputmode === 'email' || inputmode === 'url' ? ADDRESS_ATTRIBUTES : {},
)

useUnreportedText(useTemplateRef<HTMLInputElement>('input'), value)
</script>

<template>
  <LabeledField
    v-bind="$attrs"
    :label
    :hint
    :error
    :optional
    :as-page-title
    :locked="readonly || disabled"
  >
    <template #default="control">
      <input
        v-bind="{ ...control, ...typingAttributes }"
        ref="input"
        v-model="value"
        class="field-input"
        :inputmode
        :size
        :readonly
        :disabled
      />
    </template>
  </LabeledField>
</template>
