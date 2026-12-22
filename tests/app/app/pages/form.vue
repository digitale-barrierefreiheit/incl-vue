<script setup lang="ts">
/**
 * Page with a form that holds every kind of field. With `?sent` in its address the server answers as
 * if someone had sent the form without JavaScript, with nothing in it but a message that is too long.
 */
import type { DbfOption } from '@digitale-barrierefreiheit/vue'

/**
 * Federal states from which people choose theirs.
 */
const states: DbfOption[] = [
  { value: 'bayern', label: 'Bayern' },
  { value: 'mecklenburg-vorpommern', label: 'Mecklenburg-Vorpommern' },
  { value: 'thueringen', label: 'Thüringen' },
]

/**
 * Whether the server answers to a form that someone has sent.
 */
const wasSent = useRoute().query.sent !== undefined

/**
 * Largest length of a message in characters.
 */
const MESSAGE_LIMIT = 20

/**
 * What people have answered so far.
 */
const answers = reactive({
  email: '',
  message: wasSent ? 'Ich komme erst um 19 Uhr.' : '',
  state: '',
  participation: undefined as string | undefined,
  reply: undefined as string | undefined,
  days: [] as string[],
  consent: false,
})

/**
 * Errors in the answers when the form was last sent.
 */
const errors = ref<Record<string, string>>(wasSent ? findErrors() : {})

useHead({
  title: () => (Object.keys(errors.value).length > 0 ? 'Fehler: Anmeldung' : 'Anmeldung'),
})

/**
 * Checks the answers.
 *
 * @returns An error message for every wrong answer by the id of its field.
 */
function findErrors(): Record<string, string> {
  return Object.fromEntries(
    [
      ['email', 'Gib deine E-Mail-Adresse ein.', answers.email],
      [
        'message',
        'Kürze deine Nachricht auf höchstens 20 Zeichen.',
        answers.message.length <= MESSAGE_LIMIT,
      ],
      ['state', 'Wähle dein Bundesland aus.', answers.state],
      ['participation', 'Wähle aus, wie du teilnimmst.', answers.participation],
      ['reply', 'Wähle aus, wie wir dir antworten sollen.', answers.reply],
      ['consent', 'Willige ein, damit wir deine Angaben nutzen dürfen.', answers.consent],
    ]
      .filter(([, , answer]) => !answer)
      .map(([id, message]) => [id, message]),
  )
}
</script>

<template>
  <h1>Anmeldung</h1>
  <form class="form" action="/form" novalidate @submit.prevent="errors = findErrors()">
    <DbfErrorSummary title="Deine Anmeldung wurde nicht gesendet." :errors />
    <DbfTextField
      id="email"
      v-model="answers.email"
      label="E-Mail-Adresse"
      hint="An sie schicken wir die Bestätigung."
      :error="errors.email"
      inputmode="email"
      autocomplete="email"
      name="email"
    />
    <DbfTextArea
      id="message"
      v-model="answers.message"
      label="Nachricht"
      hint="Höchstens 20 Zeichen."
      :error="errors.message"
      :limit="MESSAGE_LIMIT"
      optional
      name="message"
    />
    <DbfDropdown
      id="state"
      v-model="answers.state"
      label="Bundesland"
      :options="states"
      :error="errors.state"
      name="state"
    />
    <DbfRadioGroup
      id="participation"
      v-model="answers.participation"
      legend="Wie nimmst du teil?"
      :error="errors.participation"
      name="participation"
    >
      <DbfRadioButton value="post" disabled hint="Die Frist für Briefe ist vorbei.">
        Per Brief
      </DbfRadioButton>
      <DbfRadioButton value="vor-ort">Vor Ort</DbfRadioButton>
      <DbfRadioButton value="video" hint="Den Link bekommst du per E-Mail.">
        Per Videotelefonie
      </DbfRadioButton>
    </DbfRadioGroup>
    <DbfRadioGroup
      id="reply"
      v-model="answers.reply"
      legend="Wie sollen wir dir antworten?"
      :error="errors.reply"
      name="reply"
    >
      <DbfSegmentedButton>
        <DbfSegment value="email" icon="mail">E-Mail</DbfSegment>
        <DbfSegment value="telefon" icon="phone">Telefon</DbfSegment>
        <DbfSegment value="brief" icon="print" disabled hint="Die Frist für Briefe ist vorbei.">
          Brief
        </DbfSegment>
      </DbfSegmentedButton>
    </DbfRadioGroup>
    <DbfCheckboxGroup
      v-model="answers.days"
      legend="An welchen Tagen hast du Zeit?"
      optional
      name="days"
    >
      <DbfToggleButton value="montag">Montag</DbfToggleButton>
      <DbfToggleButton value="mittwoch">Mittwoch</DbfToggleButton>
    </DbfCheckboxGroup>
    <DbfCheckboxGroup id="consent" legend="Datenschutz" :error="errors.consent">
      <DbfCheckbox v-model="answers.consent" value="ja" name="consent">
        Ihr dürft meine Angaben für die Anmeldung nutzen.
      </DbfCheckbox>
    </DbfCheckboxGroup>
    <DbfTextField
      model-value="4711"
      label="Mitgliedsnummer"
      hint="Der Verein vergibt sie."
      readonly
    />
    <div class="actions">
      <DbfButton type="submit">Anmelden</DbfButton>
    </div>
  </form>
</template>
