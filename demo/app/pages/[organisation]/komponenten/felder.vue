<script setup lang="ts">
/**
 * Fields, in which people write or from which they choose, and the summary of their errors.
 */
import { PASSWORD_RULES, suggestPassword } from '../../../account/password.ts'
import { MAIL_TIMES } from '../../../settings/mail-times.ts'
import ShowcaseEntry from '../../../showcase/ShowcaseEntry.vue'

definePageMeta({ title: 'Felder' })

/**
 * Federal states of Germany, a question with more options than radio buttons have room for.
 */
const STATES = [
  'Baden-Württemberg',
  'Bayern',
  'Berlin',
  'Brandenburg',
  'Bremen',
  'Hamburg',
  'Hessen',
  'Mecklenburg-Vorpommern',
  'Niedersachsen',
  'Nordrhein-Westfalen',
  'Rheinland-Pfalz',
  'Saarland',
  'Sachsen',
  'Sachsen-Anhalt',
  'Schleswig-Holstein',
  'Thüringen',
].map((state) => ({ value: state, label: state }))

/**
 * What people write into the fields.
 */
const answers = reactive({
  name: '',
  telephone: '',
  city: '',
  email: 'kim.example.org',
  number: 'P-2027-014',
  signature: '',
  note: '',
  text: 'Ein Link am Anfang der Seite führt gleich zum Inhalt.',
  state: '',
  time: '8',
  currentPassword: '',
  newPassword: '',
  messageCode: '',
  letterCode: '',
})

/**
 * Errors that the summary shows.
 */
const ERRORS = {
  ort: 'Gib den Ort ein, in dem du wohnst.',
  'e-mail': 'Der E-Mail-Adresse fehlt das @-Zeichen.',
}
</script>

<template>
  <div class="app-head"><h1>Felder</h1></div>
  <ShowcaseEntry name="Text Field">
    <div class="form">
      <DbfTextField v-model="answers.name" label="Vor- und Nachname" autocomplete="off" />
      <DbfTextField
        v-model="answers.telephone"
        label="Telefonnummer"
        hint="Nur, wenn wir dich anrufen dürfen."
        optional
        inputmode="tel"
        autocomplete="off"
        :size="20"
      />
      <DbfTextField
        v-model="answers.number"
        label="Nummer der Prüfung"
        hint="Sie steht fest. Du kannst sie kopieren."
        readonly
        :size="12"
      />
      <DbfTextField
        v-model="answers.signature"
        label="Unterschrift"
        hint="Unterschreiben kannst du, sobald die Prüfung abgeschlossen ist."
        disabled
      />
    </div>
  </ShowcaseEntry>
  <ShowcaseEntry name="Text Area">
    <div class="form">
      <DbfTextArea
        v-model="answers.note"
        label="Anmerkung"
        hint="Was sollen die anderen wissen?"
        optional
        :limit="200"
      />
      <DbfTextArea v-model="answers.text" label="Was wir geprüft haben" readonly :rows="2" />
    </div>
  </ShowcaseEntry>
  <ShowcaseEntry name="Dropdown">
    <div class="form">
      <DbfDropdown v-model="answers.state" label="Bundesland" :options="STATES" />
      <DbfDropdown
        v-model="answers.time"
        label="Uhrzeit der E-Mail"
        :options="MAIL_TIMES"
        setting
      />
    </div>
  </ShowcaseEntry>
  <ShowcaseEntry name="Password Field">
    <p>Nimm hier kein Passwort, das du wirklich benutzt.</p>
    <div class="form">
      <DbfPasswordField
        v-model="answers.currentPassword"
        label="Passwort"
        autocomplete="current-password"
      />
      <DbfPasswordField
        v-model="answers.newPassword"
        label="Neues Passwort"
        autocomplete="new-password"
        :rules="PASSWORD_RULES"
        :suggest="suggestPassword"
      />
    </div>
  </ShowcaseEntry>
  <ShowcaseEntry name="Code Field">
    <div class="form">
      <DbfCodeField
        v-model="answers.messageCode"
        label="Code aus der SMS"
        hint="Er hat 6 Ziffern."
        :digits="6"
        :group-size="3"
      />
      <DbfCodeField
        v-model="answers.letterCode"
        label="Code aus dem Brief"
        hint="Er hat 12 Ziffern."
        :digits="12"
      />
    </div>
  </ShowcaseEntry>
  <ShowcaseEntry name="Error Summary">
    <div class="form">
      <DbfErrorSummary
        title="Deine Angaben sind nicht gespeichert."
        :errors="ERRORS"
        :heading-level="3"
      />
      <DbfTextField id="ort" v-model="answers.city" label="Ort" :error="ERRORS.ort" />
      <DbfTextField
        id="e-mail"
        v-model="answers.email"
        label="E-Mail-Adresse"
        :error="ERRORS['e-mail']"
        inputmode="email"
      />
    </div>
  </ShowcaseEntry>
</template>
