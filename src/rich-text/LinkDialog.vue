<script setup lang="ts">
/**
 * Dialog of the editor that asks for the address and the words of a link. It also changes a link and takes it away.
 */
import { computed, onMounted, reactive, shallowRef, useId, useTemplateRef, watch } from 'vue'
import DbfButton from '../actions/DbfButton.vue'
import DialogButtons from '../dialogs/DialogButtons.vue'
import { useErrorFocus } from '../dialogs/error-focus.ts'
import { useModal } from '../dialogs/use-modal.ts'
import DbfTextField from '../fields/DbfTextField.vue'
import { ignoreHeldEnter } from '../shared/held-key.ts'
import { useSpokenLine } from '../shared/spoken-line.ts'
import type { PlacedLink, TextLink } from './editing/text-links.ts'
import { completeAddress } from './link-address.ts'

/**
 * Place of the link in the text. The dialog is open as long as it has one.
 */
const place = defineModel<PlacedLink>('place')

const emit = defineEmits<{
  /** Someone wants a link with this address and these words there. */
  put: [place: PlacedLink, link: TextLink]
  /** Someone wants no link there any more. */
  remove: [place: PlacedLink]
  /** Someone has closed the dialog without a change. */
  cancel: []
}>()

/**
 * Id of the title, which names the dialog.
 */
const titleId = useId()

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
const { words: spokenWords } = line

/**
 * Whether the dialog is open. It follows the browser, which closes it with the Escape key.
 */
const open = computed({
  get: () => place.value !== undefined,
  set: (isOpen) => isOpen || cancel(),
})

/**
 * What the dialog does, as its title and its first button say.
 */
const action = computed(() => (place.value?.address ? 'Link ändern' : 'Link einfügen'))

/**
 * What stands in the fields.
 */
const typed = reactive<TextLink>({ address: '', words: '' })

/**
 * What is wrong with the answers.
 */
const errors = shallowRef<Partial<TextLink>>({})

/**
 * What the text has filled in when the dialog has opened last.
 */
let filledIn: TextLink = { address: '', words: '' }

/**
 * Tells the page that the browser has closed the dialog.
 */
const followBrowser = useModal(dialog, open)

/**
 * Leads people to the first error after an action.
 */
const leadToError = useErrorFocus({ dialog, isChecking: () => false, line })

/**
 * Prepares the fields. What the text knows about the link fills them in. If it knows nothing, they keep what people have
 * written there before „Abbrechen“.
 *
 * @param link - Link in the text, or the place for one.
 */
function prepare(link: PlacedLink): void {
  line.clear()
  errors.value = {}
  for (const field of ['address', 'words'] as const) {
    if (link[field] || filledIn[field]) typed[field] = link[field]
  }
  filledIn = link
}

/**
 * Marks the old address, so that a new one takes its place when people paste it. They see its beginning.
 */
function markAddress(): void {
  const address = dialog.value!.querySelector('input')!
  if (document.activeElement !== address) return
  address.setSelectionRange(0, address.value.length, 'backward')
  address.scrollLeft = 0
}

/**
 * Closes the dialog and changes nothing.
 */
function cancel(): void {
  if (!place.value) return
  place.value = undefined
  emit('cancel')
}

/**
 * Closes the dialog after an action, with empty fields for the next one.
 *
 * @returns Place of the link.
 */
function finish(): PlacedLink {
  const link = place.value!
  place.value = undefined
  Object.assign(typed, { address: '', words: '' })
  return link
}

/**
 * Checks the answers and tells about the link, or says what is wrong.
 */
function act(): void {
  const link = { address: completeAddress(typed.address), words: typed.words.trim() }
  const addressError = typed.address.trim()
    ? 'Gib die Adresse vollständig ein, etwa https://w3.org/.'
    : 'Gib die Adresse der Seite ein, etwa https://w3.org/.'
  errors.value = {
    address: link.address ? undefined : addressError,
    words: link.words ? undefined : 'Gib die Wörter ein, die zum Link werden.',
  }
  if (link.address && link.words) emit('put', finish(), link)
  else void leadToError()
}

watch(place, (link) => link && prepare(link))
onMounted(() => watch(open, (isOpen) => isOpen && markAddress(), { flush: 'post' }))
</script>

<template>
  <dialog
    ref="dialog"
    class="dialog"
    :aria-labelledby="titleId"
    @cancel.self="cancel"
    @close="followBrowser"
    @keydown="ignoreHeldEnter"
  >
    <h2 :id="titleId" class="dialog-title">{{ action }}</h2>
    <form class="form" novalidate @submit.prevent="act">
      <DbfTextField
        v-model="typed.address"
        label="Adresse der Seite"
        hint="Zum Beispiel https://w3.org/"
        :error="errors.address"
        name="adresse"
        inputmode="url"
        autocomplete="off"
      />
      <DbfTextField
        v-model="typed.words"
        label="Linktext"
        hint="Diese Wörter werden zum Link. Nenne das Ziel, etwa „Programm des Sommerfests“."
        :error="errors.words"
        name="linktext"
        autocomplete="off"
      />
      <div class="actions">
        <DialogButtons
          :action-label="action"
          cancel-label="Abbrechen"
          :focused="false"
          :loading="false"
          @cancel="cancel"
        />
        <DbfButton v-if="place?.address" variant="quiet" @click="emit('remove', finish())">
          Link entfernen
        </DbfButton>
      </div>
      <div class="visually-hidden" aria-live="assertive">{{ spokenWords }}</div>
    </form>
  </dialog>
</template>
