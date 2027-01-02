<script setup lang="ts">
/**
 * Everything with which people choose: for an answer, a view or a setting.
 */
import { CRITERIA, FREQUENT_CRITERIA } from '../../../defects/criteria.ts'
import ShowcaseEntry from '../../../showcase/ShowcaseEntry.vue'

definePageMeta({ title: 'Auswahl' })

/**
 * What people have chosen.
 */
const choices = reactive({
  hasRead: false,
  devices: ['tastatur'],
  tools: [] as string[],
  result: '',
  contact: 'e-mail',
  isBookmarked: false,
  severities: ['Hoch'],
  view: 'liste',
  column: 'namen',
  tellsAll: false,
  tellsDeadlines: true,
  showsCaptions: true,
  criteria: [] as string[],
  criterion: '',
})
</script>

<template>
  <div class="app-head"><h1>Auswahl</h1></div>
  <ShowcaseEntry name="Checkbox">
    <div class="form">
      <DbfCheckbox v-model="choices.hasRead">Ich habe die Anleitung gelesen</DbfCheckbox>
      <DbfCheckboxGroup
        v-model="choices.devices"
        legend="Womit prüfst du?"
        hint="Wähle alles aus, was passt."
      >
        <DbfCheckbox value="tastatur">Nur mit der Tastatur</DbfCheckbox>
        <DbfCheckbox value="screenreader" hint="Zum Beispiel NVDA oder VoiceOver">
          Mit einem Screenreader
        </DbfCheckbox>
        <DbfCheckbox value="braille" disabled hint="Die Braillezeile ist gerade verliehen.">
          Mit einer Braillezeile
        </DbfCheckbox>
      </DbfCheckboxGroup>
      <DbfCheckboxGroup
        v-model="choices.tools"
        legend="Was brauchst du dafür?"
        error="Wähle mindestens ein Gerät aus."
      >
        <DbfCheckbox value="computer">Einen Computer</DbfCheckbox>
        <DbfCheckbox value="smartphone">Ein Smartphone</DbfCheckbox>
      </DbfCheckboxGroup>
    </div>
  </ShowcaseEntry>
  <ShowcaseEntry name="Radio Button">
    <div class="form">
      <DbfRadioGroup v-model="choices.result" legend="Ist das Kriterium erfüllt?" name="ergebnis">
        <DbfRadioButton value="ja">Ja</DbfRadioButton>
        <DbfRadioButton value="teilweise" hint="Schreib dazu, was noch fehlt.">
          Zum Teil
        </DbfRadioButton>
        <DbfRadioButton value="nein">Nein</DbfRadioButton>
      </DbfRadioGroup>
      <DbfRadioGroup
        v-model="choices.contact"
        legend="So erreichen wir dich"
        setting
        name="kontakt"
      >
        <DbfRadioButton value="e-mail">Per E-Mail</DbfRadioButton>
        <DbfRadioButton value="telefon">Am Telefon</DbfRadioButton>
      </DbfRadioGroup>
    </div>
  </ShowcaseEntry>
  <ShowcaseEntry name="Toggle Button">
    <div class="form">
      <div class="actions">
        <DbfToggleButton v-model="choices.isBookmarked">Merken</DbfToggleButton>
        <DbfToggleButton v-model="choices.showsCaptions" icon="captions"
          >Untertitel</DbfToggleButton
        >
      </div>
      <DbfCheckboxGroup v-model="choices.severities" legend="Schwere">
        <DbfToggleButton value="Niedrig">Niedrig</DbfToggleButton>
        <DbfToggleButton value="Mittel">Mittel</DbfToggleButton>
        <DbfToggleButton value="Hoch">Hoch</DbfToggleButton>
      </DbfCheckboxGroup>
    </div>
  </ShowcaseEntry>
  <ShowcaseEntry name="Segmented Button">
    <div class="form">
      <DbfSegmentedButton v-model="choices.view" legend="Prüfungen zeigen als">
        <DbfSegment value="liste">Liste</DbfSegment>
        <DbfSegment value="kalender">Kalender</DbfSegment>
        <DbfSegment value="karte" disabled hint="Keine Prüfung hat einen Ort.">Karte</DbfSegment>
      </DbfSegmentedButton>
      <DbfSegmentedButton v-model="choices.column" legend="Spalte zeigt">
        <DbfSegment value="namen" icon="column-wide">Namen</DbfSegment>
        <DbfSegment value="symbole" icon="column-narrow">Symbole</DbfSegment>
      </DbfSegmentedButton>
    </div>
  </ShowcaseEntry>
  <ShowcaseEntry name="Switch">
    <div class="form">
      <DbfSwitch v-model="choices.tellsAll">Mir alles sofort melden</DbfSwitch>
      <DbfSwitchGroup legend="E-Mails" hint="Alles steht in einer einzigen E-Mail am Tag.">
        <DbfSwitch v-model="choices.tellsDeadlines" show-check-mark>Fristen</DbfSwitch>
        <DbfSwitch :model-value="true" disabled hint="Das erfährst du immer, zu deiner Sicherheit.">
          Neue Anmeldungen
        </DbfSwitch>
      </DbfSwitchGroup>
    </div>
  </ShowcaseEntry>
  <ShowcaseEntry name="Selection List">
    <div class="form">
      <DbfSelectionList
        v-model="choices.criteria"
        legend="Welche Kriterien prüfst du?"
        :nouns="{ one: 'Kriterium', many: 'Kriterien' }"
        :options="CRITERIA"
        :first="FREQUENT_CRITERIA.length"
        first-title="Oft nicht erfüllt"
      />
      <DbfSelectionList
        v-model="choices.criterion"
        legend="Welches Kriterium findest du am schwierigsten?"
        :nouns="{ one: 'Kriterium', many: 'Kriterien' }"
        :options="CRITERIA"
        scrolls
        single
        optional
      />
    </div>
  </ShowcaseEntry>
</template>
