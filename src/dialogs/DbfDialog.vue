<script setup lang="ts">
/**
 * Dialog: a window above the page that asks a question or sets a small task. The page behind it waits. It opens and
 * closes with `v-model:open`, never by itself, and gives the focus back. Its action leaves it open until the app
 * closes it. Place it outside of other forms.
 */
import { computed, useId, useTemplateRef, watch } from 'vue'
import NoticeRegion from '../notices/NoticeRegion.vue'
import { warnWhen } from '../shared/developer-warnings.ts'
import { ignoreHeldEnter } from '../shared/held-key.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { useSpokenLine } from '../shared/spoken-line.ts'
import { endButtonBar } from '../toolbars/bar-context.ts'
import DialogButtons from './DialogButtons.vue'
import DialogCross from './DialogCross.vue'
import { useErrorFocus } from './error-focus.ts'
import { useModal } from './use-modal.ts'

const {
  title,
  text,
  actionLabel,
  cancelLabel = 'Abbrechen',
  closeLabel = 'Schließen',
  hideCancel = false,
  showClose = false,
  atBottom = false,
  loading = false,
} = defineProps<
  ElementAttributes & {
    /** The question or the task. */
    title: string
    /** One or two sentences below the title, which describe the dialog. */
    text?: string
    /** Label of the button for the action. It says what happens, in the words of the title. */
    actionLabel: string
    /**
     * Label of the button that closes the dialog and changes nothing.
     *
     * @default 'Abbrechen'
     */
    cancelLabel?: string
    /**
     * Label of that button while the action is going on, and the name of the cross.
     *
     * @default 'Schließen'
     */
    closeLabel?: string
    /**
     * Whether the dialog has only the button for its action. Only for the end of a session: the Escape key then
     * triggers the action too.
     *
     * @default false
     */
    hideCancel?: boolean
    /**
     * Whether the dialog also shows a cross in its corner. All dialogs of a website do so or none.
     *
     * @default false
     */
    showClose?: boolean
    /**
     * Whether the dialog lies at the lower edge of the window on a phone. One with fields never does.
     *
     * @default false
     */
    atBottom?: boolean
    /**
     * Whether the action is still going on.
     *
     * @default false
     */
    loading?: boolean
  }
>()

/**
 * Whether the dialog is open. It follows the browser, which closes it with the Escape key.
 */
const open = defineModel<boolean>('open', { default: false })

const emit = defineEmits<{
  /** Someone activates the button for the action, or presses the Enter key in a field. */
  action: []
}>()

const slots = defineSlots<{
  /** One to three fields. */
  default?(): unknown
  /** Notice below the buttons, such as one that tells that something has not worked. */
  notice?(): unknown
}>()

/**
 * Id of the title, which names the dialog.
 */
const titleId = useId()

/**
 * Id of the text, which describes the dialog.
 */
const textId = useId()

/**
 * The dialog.
 */
const dialog = useTemplateRef<HTMLDialogElement>('dialog')

/**
 * Line that only screen readers read out.
 */
const line = useSpokenLine()

/**
 * What the line says now.
 */
const { words } = line

/**
 * What the buttons have to know.
 */
const buttons = computed(() => ({
  actionLabel,
  cancelLabel: hideCancel ? undefined : loading ? closeLabel : cancelLabel,
  focused: !slots.default,
  loading,
}))

/**
 * Tells the app that the browser has closed the dialog.
 */
const followBrowser = useModal(dialog, open)

endButtonBar()

/**
 * Leads people to the first error after an action.
 */
const leadToError = useErrorFocus({ dialog, isChecking: () => loading, line })

/**
 * Tells the app about the action.
 */
function act(): void {
  emit('action')
  void leadToError()
}

/**
 * Answers the Escape key: it closes the dialog, or triggers the action of one without „Abbrechen“. The app learns that at
 * once, because the browser reports a closed dialog only a moment later.
 *
 * @param event - Wish to close the dialog, which the browser reports.
 */
function answerEscape(event: Event): void {
  if (!hideCancel || loading) {
    open.value = false
    return
  }
  event.preventDefault()
  act()
}

/**
 * Tells whether another dialog lies above or below this one.
 *
 * @returns Whether the page has another open dialog.
 */
function isOtherOpen(): boolean {
  const dialogs = [...document.querySelectorAll('dialog[open]')]
  return dialogs.some((other) => other !== dialog.value)
}

watch(
  () => [open.value, title, text] as const,
  ([isOpen], [wasOpen]) => {
    line.clear()
    if (isOpen && wasOpen) line.say([title, text].filter(Boolean).join(' '))
  },
)

warnWhen(
  () => open.value && !hideCancel && isOtherOpen(),
  'Another dialog is open already. Only the warning before the end of a session may appear above one.',
)
</script>

<template>
  <dialog
    ref="dialog"
    class="dialog"
    :class="{ 'dialog-at-bottom': atBottom && !slots.default }"
    :aria-labelledby="titleId"
    :aria-describedby="text && textId"
    @cancel.self="answerEscape"
    @close="followBrowser"
    @keydown="ignoreHeldEnter"
  >
    <h2 :id="titleId" class="dialog-title">{{ title }}</h2>
    <DialogCross v-if="showClose && !hideCancel" :label="closeLabel" @close="open = false" />
    <p v-if="text" :id="textId">{{ text }}</p>
    <form v-if="slots.default" class="form" novalidate @submit.prevent="act">
      <slot />
      <div class="actions"><DialogButtons v-bind="buttons" @cancel="open = false" /></div>
      <div class="visually-hidden" aria-live="assertive">{{ words }}</div>
    </form>
    <template v-else>
      <form class="actions" @submit.prevent="act">
        <DialogButtons v-bind="buttons" @cancel="open = false" />
      </form>
      <div class="visually-hidden" aria-live="assertive">{{ words }}</div>
    </template>
    <NoticeRegion><slot name="notice" /></NoticeRegion>
  </dialog>
</template>
