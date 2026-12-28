<script setup lang="ts">
/**
 * Field for a longer text that others read on a page, such as a post. People give it headings, lists and links while
 * they write, and it looks nearly as it will on that page. Its scripts come only once an editor stands on the page.
 * Until then, and wherever they do not come, people write in a plain text area.
 */
import { computed, useTemplateRef } from 'vue'
import LabeledField from '../fields/LabeledField.vue'
import { useControlIds } from '../shared/control-ids.ts'
import type { ControlAttributes } from '../shared/native-attributes.ts'
import { referTo } from '../shared/references.ts'
import { LISTS, listStyles } from './buttons.ts'
import EditorShortcuts from './EditorShortcuts.vue'
import EditorToolbar from './EditorToolbar.vue'
import EditorWarning from './EditorWarning.vue'
import LinkDialog from './LinkDialog.vue'
import { useRichText } from './use-rich-text.ts'
import { useTextLinks } from './use-text-links.ts'

defineOptions({ inheritAttrs: false })

const {
  id,
  label,
  hint,
  error,
  optional = false,
  subheadings = false,
  english = false,
  look = 'separate',
  labels = 'words',
} = defineProps<
  ControlAttributes & {
    /** Id of the text, for example for links that lead to it. */
    id?: string
    /** What belongs in the field. It names the text, such as “Text des Beitrags”, and not the editor. */
    label: string
    /** Sentence that helps to write, such as a reminder of headings. */
    hint?: string
    /** What is wrong with the text and how to correct it, without the word “Fehler:”. */
    error?: string
    /**
     * Whether people may leave the text empty. The label says so.
     *
     * @default false
     */
    optional?: boolean
    /**
     * Whether the toolbar has a button for subheadings.
     *
     * @default false
     */
    subheadings?: boolean
    /**
     * Whether the toolbar has a button that marks English words, so that screen readers pronounce them right.
     *
     * @default false
     */
    english?: boolean
    /**
     * How the buttons stand together: each with its own frame, those of a group in a block, or all in one frame.
     *
     * @default 'separate'
     */
    look?: 'separate' | 'in-blocks' | 'in-frame'
    /**
     * What the buttons show: words, symbols alone, or both. Symbols alone get a tooltip, and a list below the text says
     * what they mean.
     *
     * @default 'words'
     */
    labels?: 'words' | 'symbols' | 'both'
  }
>()

/**
 * The text as HTML. It is empty as long as nobody has written anything.
 */
const html = defineModel<string>({ required: true })

/**
 * Id of the text.
 */
const { controlId } = useControlIds(() => id)

/**
 * Id of the label, which names the text.
 */
const labelId = computed(() => `${controlId.value}-label`)

/**
 * Id of the warning about a text that would lose something here.
 */
const warningId = computed(() => `${controlId.value}-warning`)

/**
 * Switches of the toolbar for paragraphs and words.
 */
const styles = computed(() => listStyles(subheadings, english))

/**
 * Element around toolbar, text and text area.
 */
const box = useTemplateRef<HTMLElement>('box')

/**
 * The text in the place of the text area, and what the toolbar shows and says about it.
 */
const { richText, isReady, states, status, losesSomething } = useRichText({
  box,
  labelId,
  html,
  switches: computed(() => [...styles.value, ...LISTS]),
})

/**
 * What the dialog for links does with the text.
 */
const { linkPlace, askForLink, putLink, removeLink, goBack } = useTextLinks(richText, status)

/**
 * Tells screen readers about the text what they would hear about the text area, and warns them too.
 *
 * @param control - Attributes of the text area.
 * @returns The attributes of the text.
 */
function describeText(control: Record<string, unknown>): Record<string, unknown> {
  const description = control['aria-describedby'] as string | undefined
  return {
    ...Object.fromEntries(Object.entries(control).filter(([name]) => name.startsWith('aria-'))),
    'aria-describedby': referTo(description, losesSomething.value && warningId.value),
  }
}
</script>

<template>
  <LabeledField v-bind="$attrs" :id="controlId" :label :label-id :hint :error :optional>
    <template #default="control">
      <EditorWarning v-if="losesSomething" :id="warningId" />
      <div ref="box" class="rich-text-editor" :data-has-script="isReady ? '' : undefined">
        <EditorToolbar
          v-model:status="status"
          :text-id="controlId"
          :styles
          :look
          :labels
          :states
          @press="(command, isByPointer) => richText?.press(command, isByPointer)"
          @link="askForLink"
          @skip="richText?.goToCaret()"
        />
        <div
          v-if="isReady"
          :id="controlId"
          class="field-input rich-text-editor-text"
          role="textbox"
          aria-multiline="true"
          :aria-labelledby="labelId"
          v-bind="describeText(control)"
        />
        <textarea
          v-bind="control"
          :id="isReady ? undefined : controlId"
          v-model="html"
          class="field-input"
          rows="10"
          :hidden="isReady"
        />
      </div>
      <EditorShortcuts :labels />
      <Teleport v-if="isReady" to="body">
        <LinkDialog
          v-model:place="linkPlace"
          @put="putLink"
          @remove="removeLink"
          @cancel="goBack"
        />
      </Teleport>
    </template>
  </LabeledField>
</template>
