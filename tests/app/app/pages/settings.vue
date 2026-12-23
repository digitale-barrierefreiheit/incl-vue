<script setup lang="ts">
/**
 * Page with everything that applies at once: switches, toggle buttons and segmented buttons.
 */
useHead({ title: 'Einstellungen' })

/**
 * Whether videos show captions. The app never manages to save it.
 */
const showsCaptions = ref(false)

/**
 * Whether the last change of the captions could not be saved.
 */
const captionsNotSaved = ref(false)

/**
 * Whether videos play an audio description.
 */
const playsAudioDescription = ref(true)

/**
 * Whether a text is bold.
 */
const isBold = ref(false)

/**
 * How a list shows its dates.
 */
const view = ref('liste')

/**
 * Takes a change of the captions back, because it cannot be saved.
 */
async function saveCaptions(): Promise<void> {
  captionsNotSaved.value = false
  await nextTick()
  showsCaptions.value = false
  captionsNotSaved.value = true
}
</script>

<template>
  <h1>Einstellungen</h1>
  <DbfSwitchGroup legend="Videos" hint="Die Einstellungen gelten für alle Videos.">
    <DbfSwitch v-model="showsCaptions" @change="saveCaptions">
      Untertitel
      <template #notice>
        <DbfNotice
          v-model:open="captionsNotSaved"
          type="error"
          live="assertive"
          title="Untertitel sind weiterhin aus."
        >
          Wir konnten die Änderung nicht speichern.
        </DbfNotice>
      </template>
    </DbfSwitch>
    <DbfSwitch v-model="playsAudioDescription" hint="Eine Stimme beschreibt das Bild.">
      Audiodeskription
    </DbfSwitch>
    <DbfSwitch :model-value="true" disabled hint="Dein Gerät schaltet sie ein.">
      Gebärdensprache
    </DbfSwitch>
  </DbfSwitchGroup>
  <h2>Text</h2>
  <div class="actions">
    <DbfToggleButton v-model="isBold">Fett</DbfToggleButton>
    <DbfToggleButton icon="captions" disabled hint-id="captions-hint">Untertitel</DbfToggleButton>
    <p id="captions-hint">Für dieses Video gibt es keine Untertitel.</p>
  </div>
  <div class="actions">
    <DbfToggleButton disabled hint="Überschriften sind immer fett.">Überschrift</DbfToggleButton>
  </div>
  <DbfSegmentedButton v-model="view" legend="Termine zeigen als">
    <DbfSegment value="liste">Liste</DbfSegment>
    <DbfSegment value="kalender">Kalender</DbfSegment>
  </DbfSegmentedButton>
</template>
