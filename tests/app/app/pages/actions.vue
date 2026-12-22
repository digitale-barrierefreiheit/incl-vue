<script setup lang="ts">
/**
 * Page with every kind of button, and with the notices that tell what came of an action.
 */
useHead({ title: 'Aktionen' })

/**
 * Whether the app is sending something.
 */
const isSending = ref(false)

/**
 * Whether the app could not send it.
 */
const sendFailed = ref(false)

/**
 * Sends something, which takes a moment and fails.
 */
async function send(): Promise<void> {
  sendFailed.value = false
  isSending.value = true
  await new Promise((resolve) => setTimeout(resolve, 300))
  isSending.value = false
  sendFailed.value = true
}
</script>

<template>
  <h1>Aktionen</h1>
  <div class="actions">
    <DbfButton :loading="isSending" loading-label="Der Antrag wird gesendet." @click="send">
      Senden
    </DbfButton>
    <DbfButton variant="secondary" direction="backward">
      <template #icon><span class="icon icon-back"></span></template>
      Zurück
    </DbfButton>
    <DbfButton variant="quiet" direction="none">Abbrechen</DbfButton>
    <DbfIconButton icon="search" label="Suche" />
  </div>
  <div class="actions">
    <DbfButton variant="secondary" disabled-reason="Gerade gibt es keine Verbindung.">
      Speichern
    </DbfButton>
  </div>
  <DbfNotice
    v-model:open="sendFailed"
    type="error"
    live="assertive"
    title="Der Antrag wurde nicht gesendet."
  >
    Die Verbindung ist abgebrochen.
    <template #actions>
      <DbfButton variant="secondary" @click="send">Noch einmal senden</DbfButton>
    </template>
  </DbfNotice>
  <DbfNotice type="important" title="Die Versammlung ist verlegt." :heading-level="2">
    <p>Sie findet am 18. März statt.</p>
  </DbfNotice>
  <DbfNotice type="warning" title="Die Frist endet morgen.">Schick deinen Antrag ab.</DbfNotice>
  <DbfNotice type="info">Du kannst uns auch anrufen.</DbfNotice>
  <DbfNotice type="success" label="Gespeichert" title="Deine Angaben sind gespeichert.">
    Du kannst sie jederzeit ändern.
  </DbfNotice>
</template>
