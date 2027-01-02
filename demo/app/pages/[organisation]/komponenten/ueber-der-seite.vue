<script setup lang="ts">
/**
 * What appears above the page or beside something, and only for a moment.
 */
import ShowcaseEntry from '../../../showcase/ShowcaseEntry.vue'
import { waitForServer } from '../../../waiting/wait-for-server.ts'

definePageMeta({ title: 'Über der Seite' })

/**
 * Dialog that is open.
 */
const openDialog = ref<'question' | 'link' | 'bottom'>()

/**
 * Title of the notice about the last action.
 */
const result = ref('')

/**
 * Address that people enter into a dialog.
 */
const address = ref('')

/**
 * What is wrong with this address.
 */
const addressError = ref('')

/**
 * Whether the demo behaves as if it were waiting for a server.
 */
const isWaiting = ref(false)

/**
 * Whether the surface behind captions is dark.
 */
const isSurfaceDark = ref(true)

/**
 * How the demo shows the inspections.
 */
const view = ref('liste')

/**
 * Makes the state of one dialog out of the name of the open one.
 *
 * @param name - Name of the dialog.
 * @returns Whether it is open.
 */
function useDialog(name: NonNullable<typeof openDialog.value>) {
  return computed({
    get: () => openDialog.value === name,
    set: (isOpen: boolean) => {
      openDialog.value = isOpen ? name : undefined
    },
  })
}

/**
 * Whether the question is open.
 */
const isQuestionOpen = useDialog('question')

/**
 * Whether the dialog with a field is open.
 */
const isLinkOpen = useDialog('link')

/**
 * Whether the dialog at the lower edge is open.
 */
const isBottomOpen = useDialog('bottom')

/**
 * Opens a dialog. The notice about the last one goes.
 *
 * @param name - Name of the dialog.
 */
function open(name: typeof openDialog.value): void {
  result.value = ''
  openDialog.value = name
}

/**
 * Closes the dialog and says what has happened.
 *
 * @param title - Title of the notice.
 */
function finish(title: string): void {
  openDialog.value = undefined
  result.value = title
}

/**
 * Deletes a draft that does not exist, after a short time as on a server.
 */
async function deleteDraft(): Promise<void> {
  isWaiting.value = true
  await waitForServer()
  isWaiting.value = false
  finish('Der Entwurf ist gelöscht.')
}

/**
 * Checks the address and closes the dialog if it is right.
 */
function insertLink(): void {
  addressError.value = URL.canParse(address.value)
    ? ''
    : 'Gib die ganze Adresse ein, zum Beispiel https://w3.org/.'
  if (!addressError.value) finish('Der Link ist eingefügt.')
}
</script>

<template>
  <div class="app-head"><h1>Über der Seite</h1></div>
  <ShowcaseEntry name="Dialog">
    <div class="actions">
      <DbfButton variant="secondary" direction="none" @click="open('question')">
        Entwurf löschen
      </DbfButton>
      <DbfButton variant="secondary" direction="none" @click="open('link')"
        >Link einfügen</DbfButton
      >
      <DbfButton variant="secondary" direction="none" @click="open('bottom')">Abmelden</DbfButton>
    </div>
    <DbfNotice
      type="success"
      live="polite"
      :open="result !== ''"
      :title="result"
      @update:open="result = ''"
    />
    <DbfDialog
      v-model:open="isQuestionOpen"
      title="Entwurf löschen?"
      text="Der Text ist dann weg. Du kannst ihn nicht zurückholen."
      action-label="Entwurf löschen"
      :loading="isWaiting"
      @action="deleteDraft"
    />
    <DbfDialog
      v-model:open="isLinkOpen"
      title="Link einfügen"
      action-label="Link einfügen"
      show-close
      @action="insertLink"
    >
      <DbfTextField
        v-model="address"
        label="Adresse der Seite"
        hint="Zum Beispiel https://w3.org/"
        :error="addressError"
        inputmode="url"
        autocapitalize="none"
        :spellcheck="false"
      />
    </DbfDialog>
    <DbfDialog
      v-model:open="isBottomOpen"
      title="Auf diesem Gerät abmelden?"
      text="Auf deinen anderen Geräten bleibst du angemeldet."
      action-label="Abmelden"
      at-bottom
      @action="finish('Du wärst jetzt abgemeldet.')"
    />
  </ShowcaseEntry>
  <ShowcaseEntry name="Popover">
    <div class="actions">
      <DbfPopover label="Untertitel einstellen">
        <DbfSwitch v-model="isSurfaceDark" show-check-mark>
          Dunkle Fläche hinter den Untertiteln
        </DbfSwitch>
      </DbfPopover>
      <DbfPopover label="Was ist Audiodeskription?" variant="quiet">
        <p>
          Bei einer Audiodeskription beschreibt eine Stimme in den Sprechpausen, was im Bild zu
          sehen ist.
        </p>
      </DbfPopover>
    </div>
  </ShowcaseEntry>
  <ShowcaseEntry name="Tooltip">
    <p>Zeig mit der Maus auf ein Symbol, oder geh mit der Tab-Taste dorthin.</p>
    <div class="actions">
      <DbfIconButton icon="print" label="Drucken" />
      <DbfIconButton icon="search" label="Suchen" />
    </div>
  </ShowcaseEntry>
  <ShowcaseEntry name="Callout">
    <div class="form">
      <div>
        <DbfCallout>
          <strong>Neu:</strong> Du kannst dir die Prüfungen jetzt auch als Kalender ansehen.
        </DbfCallout>
        <DbfSegmentedButton v-model="view" legend="Prüfungen zeigen als">
          <DbfSegment value="liste">Liste</DbfSegment>
          <DbfSegment value="kalender">Kalender</DbfSegment>
        </DbfSegmentedButton>
      </div>
    </div>
  </ShowcaseEntry>
</template>
