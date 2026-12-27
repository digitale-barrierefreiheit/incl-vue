<script setup lang="ts">
/**
 * Page with a form that holds a selection list in each of its forms: with frequent options first or in a box
 * that scrolls, for several answers or for one. The form also works without JavaScript. The answers stand in
 * the address then, and the server shows them again, together with the errors.
 */
import { CRITERIA, LANGUAGES } from '../options.ts'

/**
 * Address of the page, with the answers of someone who has sent the form without JavaScript.
 */
const { query } = useRoute()

/**
 * What people have answered so far.
 */
const answers = reactive({
  languages: readAnswers('languages'),
  talk: readAnswers('talk')[0] ?? 'fi',
  learning: readAnswers('learning'),
  hardest: readAnswers('hardest')[0] ?? '3.3.3',
  criteria: readAnswers('criteria'),
})

/**
 * Errors in the answers when the form was last sent.
 */
const errors = ref<Record<string, string>>(query.sent === undefined ? {} : findErrors())

useHead({
  title: () => (Object.keys(errors.value).length > 0 ? 'Fehler: Dein Profil' : 'Dein Profil'),
})

/**
 * Reads the answers to a question from the address.
 *
 * @param name - Name of the question in the form.
 * @returns Values of the options that someone has sent.
 */
function readAnswers(name: string): string[] {
  return [query[name] ?? []].flat().map(String)
}

/**
 * Checks the answers.
 *
 * @returns An error message for every question without an answer by the id of its list.
 */
function findErrors(): Record<string, string> {
  return {
    ...(answers.languages.length === 0 && { languages: 'Wähle mindestens eine Sprache aus.' }),
    ...(answers.criteria.length === 0 && { criteria: 'Wähle mindestens ein Kriterium aus.' }),
  }
}
</script>

<template>
  <h1>Dein Profil</h1>
  <form class="form" action="/selection" novalidate @submit.prevent="errors = findErrors()">
    <DbfErrorSummary title="Dein Profil wurde nicht gespeichert." :errors />
    <input type="hidden" name="sent" value="ja" />
    <DbfSelectionList
      id="languages"
      v-model="answers.languages"
      legend="Welche Sprachen kannst du?"
      hint="Wähle alle Sprachen aus, die du kannst."
      :nouns="{ one: 'Sprache', many: 'Sprachen' }"
      :options="LANGUAGES"
      :error="errors.languages"
      name="languages"
    />
    <DbfSelectionList
      id="talk"
      v-model="answers.talk"
      legend="In welcher Sprache hältst du deinen Vortrag?"
      hint="Wähle eine aus."
      :nouns="{ one: 'Sprache', many: 'Sprachen' }"
      :options="LANGUAGES"
      first-title="In Deutschland häufig"
      single
      name="talk"
    />
    <DbfSelectionList
      v-model="answers.learning"
      legend="Welche Sprachen lernst du gerade?"
      :nouns="{ one: 'Sprache', many: 'Sprachen' }"
      :options="LANGUAGES"
      :first="4"
      first-title=""
      optional
      name="learning"
    />
    <DbfSelectionList
      v-model="answers.hardest"
      legend="Welches Kriterium findest du am schwierigsten?"
      :nouns="{ one: 'Kriterium', many: 'Kriterien' }"
      :options="CRITERIA"
      scrolls
      single
      optional
      name="hardest"
    />
    <DbfSelectionList
      id="criteria"
      v-model="answers.criteria"
      legend="Welche Kriterien der Stufe AA prüfst du?"
      hint="Wähle alle Kriterien aus, die du prüfst."
      :nouns="{ one: 'Kriterium', many: 'Kriterien' }"
      :options="CRITERIA"
      :error="errors.criteria"
      scrolls
      name="criteria"
    />
    <div class="actions">
      <DbfButton type="submit">Speichern</DbfButton>
      <DbfButton type="reset" variant="secondary" direction="none">Auswahl löschen</DbfButton>
    </div>
  </form>
</template>
