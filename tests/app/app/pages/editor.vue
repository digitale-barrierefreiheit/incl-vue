<script setup lang="ts">
/**
 * Page with a toolbar above a text, one with symbols above every message, each in another look, and a ribbon above a
 * recipe. The buttons only remember what is on.
 */
useHead({ title: 'Texte bearbeiten' })

/**
 * Messages with the looks of their toolbars.
 */
const MESSAGES = [
  { name: 'Anna', words: 'Der Raum ist am Dienstag frei.', look: 'separate' },
  { name: 'Ben', words: 'Ich bringe Kuchen mit.', look: 'in-blocks' },
  { name: 'Cem', words: 'Ich komme später.', look: 'in-frame' },
] as const

/**
 * What people have written.
 */
const text = ref('Wir treffen uns am Dienstag.')

/**
 * Whether the paragraph is a heading. Its letters are always bold then.
 */
const isHeading = ref(false)

/**
 * Whether the letters are bold.
 */
const isBold = ref(false)

/**
 * Whether the letters are italic.
 */
const isItalic = ref(false)

/**
 * What people have taken back, if there is anything.
 */
const canRedo = ref(false)

/**
 * What has changed after „Rückgängig“ or „Wiederholen“.
 */
const lastChange = ref('')

/**
 * What the last button above a message has done.
 */
const lastAction = ref('')

/**
 * Toolbar of the ribbon that is open.
 */
const openTab = ref('start')

/**
 * Switches the bold letters as the last action did, back or once more.
 *
 * @param isRepeated - Whether people repeat the action.
 */
function changeBold(isRepeated: boolean): void {
  isBold.value = isRepeated
  canRedo.value = !isRepeated
  lastChange.value = `„Fett“ ist wieder ${isRepeated ? 'eingeschaltet' : 'ausgeschaltet'}.`
}
</script>

<template>
  <h1>Texte bearbeiten</h1>
  <DbfToolbar v-model:status="lastChange" label="Text gestalten">
    <DbfToolbarGroup>
      <DbfToolbarButton icon="undo" direction="backward" @click="changeBold(false)">
        Rückgängig
      </DbfToolbarButton>
      <DbfToolbarButton
        icon="redo"
        :disabled-reason="canRedo ? undefined : 'Es gibt nichts zu wiederholen.'"
        @click="changeBold(true)"
      >
        Wiederholen
      </DbfToolbarButton>
    </DbfToolbarGroup>
    <DbfToolbarGroup>
      <DbfToggleButton v-model="isHeading" icon="heading">Überschrift</DbfToggleButton>
      <DbfToggleButton
        v-model="isBold"
        icon="bold"
        :disabled="isHeading"
        hint="Überschriften sind immer fett."
      >
        Fett
      </DbfToggleButton>
      <DbfToggleButton v-model="isItalic" hide-check-mark>Kursiv</DbfToggleButton>
    </DbfToolbarGroup>
  </DbfToolbar>
  <DbfTextArea v-model="text" label="Einladung" />
  <h2>Nachrichten</h2>
  <template v-for="{ name, words, look } in MESSAGES" :key="name">
    <h3>{{ name }}</h3>
    <DbfToolbar :label="`Nachricht von ${name}`" :look labels="symbols">
      <DbfToolbarGroup>
        <DbfToolbarButton icon="print" @click="lastAction = 'Gedruckt'">Drucken</DbfToolbarButton>
        <DbfToolbarButton icon="search" @click="lastAction = 'Gesucht'">Suchen</DbfToolbarButton>
      </DbfToolbarGroup>
      <DbfToolbarGroup>
        <DbfToolbarButton icon="delete" @click="lastAction = 'Gelöscht'">Löschen</DbfToolbarButton>
      </DbfToolbarGroup>
    </DbfToolbar>
    <p>{{ words }}</p>
  </template>
  <DbfDisclosure title="Was bedeuten die Symbole?">
    Der Drucker druckt die Nachricht, die Lupe sucht darin.
  </DbfDisclosure>
  <p v-if="lastAction">Zuletzt: {{ lastAction }}</p>
  <h2 id="recipe-title">Rezept</h2>
  <div>
    <DbfRibbon v-model="openTab" label="Rezept bearbeiten" content-id="recipe">
      <DbfRibbonTab id="start" label="Start">
        <DbfToolbarGroup label="Schrift">
          <DbfToggleButton v-model="isBold" hide-check-mark>Fett</DbfToggleButton>
          <DbfToggleButton v-model="isItalic" hide-check-mark>Kursiv</DbfToggleButton>
        </DbfToolbarGroup>
        <DbfToolbarGroup label="Absatz">
          <DbfToggleButton v-model="isHeading" hide-check-mark>Überschrift</DbfToggleButton>
        </DbfToolbarGroup>
      </DbfRibbonTab>
      <DbfRibbonTab id="insert" label="Einfügen">
        <DbfToolbarGroup label="Medien">
          <DbfToolbarButton @click="lastAction = 'Bild'">
            Bild <span class="visually-hidden">einfügen</span>
          </DbfToolbarButton>
          <DbfToolbarButton @click="lastAction = 'Video'">
            Video <span class="visually-hidden">einfügen</span>
          </DbfToolbarButton>
        </DbfToolbarGroup>
        <DbfToolbarGroup label="Verweise">
          <DbfToolbarButton disabled-reason="Markiere zuerst einen Text.">Link</DbfToolbarButton>
        </DbfToolbarGroup>
      </DbfRibbonTab>
    </DbfRibbon>
    <div
      id="recipe"
      role="textbox"
      aria-multiline="true"
      aria-labelledby="recipe-title"
      contenteditable="true"
    >
      <p>Erhitze die Milch langsam.</p>
      <p>Rühre den Grieß ein.</p>
    </div>
  </div>
</template>
