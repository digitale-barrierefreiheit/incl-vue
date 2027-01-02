<script setup lang="ts">
/**
 * Text area for several lines, such as a message. With a limit it counts the characters, but never cuts
 * the text off: the form says after the check what is too long.
 */
import { useTemplateRef } from 'vue'
import { warnWhen } from '../shared/developer-warnings.ts'
import type { ControlAttributes } from '../shared/native-attributes.ts'
import { useUnreportedText } from '../shared/unreported-text.ts'
import CharacterCount from './CharacterCount.vue'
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
  rows = 5,
  limit,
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
     * Number of lines that the field shows at least. It grows with the text.
     *
     * @default 5
     */
    rows?: number
    /** Largest length of the text in characters. Only with a `hint` that names it. */
    limit?: number
  }
>()

/**
 * Text in the field.
 */
const value = defineModel<string>({ required: true })

/**
 * The text area, whose characters are counted.
 */
const area = useTemplateRef<HTMLTextAreaElement>('area')

useUnreportedText(area, value)
warnWhen(() => limit !== undefined && !hint, 'A `limit` needs a `hint` that names it.')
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
      <textarea
        v-bind="control"
        ref="area"
        v-model="value"
        class="field-input"
        :rows
        :readonly
        :disabled
        :data-limit="limit"
      />
      <CharacterCount v-if="limit !== undefined" :area :text="value" :limit />
    </template>
  </LabeledField>
</template>
