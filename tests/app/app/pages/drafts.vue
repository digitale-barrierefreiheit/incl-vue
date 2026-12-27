<script setup lang="ts">
/**
 * Page with a draft: dialogs ask before it is deleted and take the address of a link, popovers explain and set
 * something. After a while without a sign of people, a dialog asks whether they are still there; with `?idle` in the
 * address, it does so at once.
 */
useHead({ title: 'Dein Entwurf' })

/**
 * Time in milliseconds that the server takes to delete the draft.
 */
const DELETION_TIME = 300

/**
 * Address of the page.
 */
const route = useRoute()

/**
 * Whether the dialog asks if the draft shall be deleted.
 */
const isAsking = ref(false)

/**
 * Whether the server is deleting the draft.
 */
const isDeleting = ref(false)

/**
 * Whether the draft is gone.
 */
const isDeleted = ref(false)

/**
 * Whether people are writing the address of a link.
 */
const isLinking = ref(false)

/**
 * What they have written.
 */
const address = ref('')

/**
 * What is wrong with the address.
 */
const addressError = ref('')

/**
 * Links in the draft.
 */
const links = ref<string[]>([])

/**
 * Whether the dialog asks if people are still there.
 */
const isIdle = ref(false)

/**
 * Whether the draft has large letters.
 */
const hasLargeLetters = ref(false)

/**
 * Deletes the draft. The dialog waits for the server.
 */
async function deleteDraft(): Promise<void> {
  isDeleting.value = true
  await new Promise((resolve) => setTimeout(resolve, DELETION_TIME))
  isDeleting.value = false
  isAsking.value = false
  isDeleted.value = true
}

/**
 * Adds the link to the draft if its address is complete.
 */
function insertLink(): void {
  const isComplete = address.value.startsWith('https://')
  addressError.value = isComplete ? '' : 'Die Adresse beginnt mit https://.'
  if (!isComplete) return
  links.value.push(address.value)
  address.value = ''
  isLinking.value = false
}

onMounted(() => {
  isIdle.value = 'idle' in route.query
})
</script>

<template>
  <h1>Dein Entwurf</h1>
  <p>Du hast den Text gestern begonnen.</p>
  <div class="actions">
    <DbfButton variant="secondary" @click="isLinking = true">Link einfügen</DbfButton>
    <DbfButton variant="quiet" @click="isAsking = true">Entwurf löschen</DbfButton>
  </div>
  <DbfNotice
    v-model:open="isDeleted"
    type="success"
    live="polite"
    title="Der Entwurf ist gelöscht."
  >
    Du kannst einen neuen Text beginnen.
  </DbfNotice>
  <ul v-if="links.length">
    <li v-for="link in links" :key="link">{{ link }}</li>
  </ul>
  <h2>Darstellung</h2>
  <div class="actions">
    <DbfPopover label="Schrift einstellen">
      <DbfSwitch v-model="hasLargeLetters">Große Buchstaben</DbfSwitch>
      <div class="actions">
        <DbfButton variant="secondary" @click="isAsking = true">Alles verwerfen</DbfButton>
      </div>
    </DbfPopover>
    <DbfPopover label="Was ist ein Entwurf?" variant="quiet">
      <p>Ein Entwurf ist ein Text, den noch niemand außer dir gelesen hat.</p>
    </DbfPopover>
  </div>
  <p>Wir löschen den Entwurf nach <DbfLink to="/questions">einem Jahr</DbfLink>.</p>
  <DbfDialog
    v-model:open="isAsking"
    title="Entwurf löschen?"
    text="Der Text ist dann weg. Du kannst ihn nicht zurückholen."
    action-label="Entwurf löschen"
    show-close
    at-bottom
    :loading="isDeleting"
    @action="deleteDraft"
  />
  <DbfDialog
    v-model:open="isLinking"
    title="Link einfügen"
    action-label="Link einfügen"
    show-close
    @action="insertLink"
  >
    <DbfTextField
      v-model="address"
      label="Adresse der Seite"
      hint="Zum Beispiel https://w3.org/"
      inputmode="url"
      autocapitalize="none"
      :error="addressError"
    />
  </DbfDialog>
  <DbfDialog
    v-model:open="isIdle"
    title="Bist du noch da?"
    text="Wir melden dich in 5 Minuten ab. Deine Eingaben bleiben erhalten."
    action-label="Angemeldet bleiben"
    hide-cancel
    @action="isIdle = false"
  />
</template>
