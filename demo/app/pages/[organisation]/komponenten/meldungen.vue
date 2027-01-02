<script setup lang="ts">
/**
 * What tells people what has happened, how something stands and how long it still takes.
 */
import ShowcaseEntry from '../../../showcase/ShowcaseEntry.vue'
import { waitForServer } from '../../../waiting/wait-for-server.ts'

definePageMeta({ title: 'Meldungen und Stände' })

/**
 * Size of the file in the example, in megabytes.
 */
const FILE_SIZE = 20

/**
 * Time in milliseconds that one megabyte takes.
 */
const MEGABYTE_TIME = 150

/**
 * Whether the notice that people call for is there.
 */
const isSaved = ref(false)

/**
 * Whether the list in the example is on its way.
 */
const isLoading = ref(false)

/**
 * How many megabytes have arrived.
 */
const uploaded = ref(0)

/**
 * Whether the upload is going on.
 */
const isUploading = ref(false)

/**
 * Timer that lets the next megabyte arrive.
 */
let timer: ReturnType<typeof setInterval> | undefined

/**
 * Loads the list for a moment.
 */
async function load(): Promise<void> {
  isLoading.value = true
  await waitForServer()
  isLoading.value = false
}

/**
 * Stops the upload.
 */
function stop(): void {
  clearInterval(timer)
  isUploading.value = false
}

/**
 * Starts the upload.
 */
function upload(): void {
  uploaded.value = 0
  isUploading.value = true
  timer = setInterval(() => {
    uploaded.value += 1
    if (uploaded.value === FILE_SIZE) stop()
  }, MEGABYTE_TIME)
}

onBeforeUnmount(stop)
</script>

<template>
  <div class="app-head"><h1>Meldungen und Stände</h1></div>
  <ShowcaseEntry name="Notice">
    <h3>Arten</h3>
    <DbfNotice type="error" title="Der Bericht ist nicht gespeichert.">
      Die Verbindung ist abgebrochen. Dein Text steht noch im Feld.
    </DbfNotice>
    <DbfNotice type="warning" title="Die Frist endet morgen.">
      Danach kannst du nichts mehr eintragen.
    </DbfNotice>
    <DbfNotice type="info">Du kannst uns auch anrufen.</DbfNotice>
    <DbfNotice type="success" title="Die Prüfung ist abgeschlossen.">
      Alle Mängel sind behoben.
    </DbfNotice>
    <DbfNotice type="important" title="Die Schulung ist verlegt.">
      Sie findet am 18.&nbsp;Mai statt.
    </DbfNotice>
    <h3>Nach einer Aktion</h3>
    <div class="actions">
      <DbfButton variant="secondary" direction="none" @click="isSaved = true">
        Entwurf speichern
      </DbfButton>
    </div>
    <DbfNotice
      v-model:open="isSaved"
      type="success"
      live="polite"
      title="Der Entwurf ist gespeichert."
    >
      Du findest ihn in der Liste der Prüfungen.
      <template #actions>
        <DbfButton variant="secondary" @click="isSaved = false">Rückgängig machen</DbfButton>
      </template>
    </DbfNotice>
  </ShowcaseEntry>
  <ShowcaseEntry name="Badge">
    <div class="actions">
      <DbfBadge hide-separator>Entwurf</DbfBadge>
      <DbfBadge type="emphasis" hide-separator>Neu</DbfBadge>
      <DbfBadge type="emphasis-in-frame" hide-separator>Pilot</DbfBadge>
      <DbfBadge type="emphasis-filled" hide-separator>Testumgebung</DbfBadge>
      <DbfBadge type="emphasis" square hide-separator>Eckig</DbfBadge>
    </div>
    <div class="actions">
      <DbfBadge type="error" hide-separator>Gescheitert</DbfBadge>
      <DbfBadge type="warning" hide-separator>Überfällig</DbfBadge>
      <DbfBadge type="info" hide-separator>In Prüfung</DbfBadge>
      <DbfBadge type="success" hide-separator>Abgeschlossen</DbfBadge>
      <DbfBadge type="important" hide-separator>Verlegt</DbfBadge>
    </div>
    <p>
      Eine Zahl sagt, wie viel wartet: Mängel<DbfBadgeCount :count="12" hidden-text="offen" />,
      Berichte<DbfBadgeCount :count="3" hidden-text="neu" quiet />
    </p>
  </ShowcaseEntry>
  <ShowcaseEntry name="Progress">
    <h3>Ladezeichen</h3>
    <div class="actions">
      <DbfButton variant="secondary" direction="none" @click="load">Liste laden</DbfButton>
    </div>
    <DbfLoading
      :loading="isLoading"
      label="Die Liste wird geladen."
      loaded-label="Die Liste ist geladen."
    />
    <h3>Balken</h3>
    <DbfProgress
      :running="isUploading"
      label="Bericht.pdf wird hochgeladen"
      :value="uploaded"
      :max="FILE_SIZE"
      :value-text="`${uploaded} von ${FILE_SIZE} MB`"
      done-label="Bericht.pdf ist hochgeladen."
      cancellable
      @cancel="stop"
    >
      <div class="actions">
        <DbfButton variant="secondary" direction="none" @click="upload">
          Bericht hochladen
        </DbfButton>
      </div>
    </DbfProgress>
    <h3>Ziel</h3>
    <DbfGoal :reached="4300" :target="5000">
      <template #value>4.300&nbsp;€</template>
      von 5.000&nbsp;€ für eine Braillezeile
    </DbfGoal>
    <DbfGoal :reached="75" :target="120" ring>
      <template #value>75</template>
      von 120 Mitgliedern haben abgestimmt
    </DbfGoal>
  </ShowcaseEntry>
</template>
