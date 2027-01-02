<script setup lang="ts">
/**
 * Page that asks for nothing but a new password, so that its label is the title. With `?sent` in its address the server
 * answers as if someone had sent a password that is too short, which it never sends back.
 */
import type { DbfPasswordRule } from '@digitale-barrierefreiheit/vue'

useHead({ title: 'Neues Passwort' })

/**
 * What a password needs.
 */
const RULES: DbfPasswordRule[] = [
  { text: 'mindestens 15 Zeichen', least: 15, count: (password) => [...password].length },
  {
    text: 'bei Buchstaben nur A bis Z, kein ä, ö, ü oder ß',
    count: (password) => Number(password !== '' && findProblem(password) === ''),
  },
]

/**
 * Words for a suggestion. An app needs thousands of them and lets chance choose.
 */
const WORDS = ['Laterne', 'Regen', 'Tasse', 'Wolke', 'Kirsche']

/**
 * New password.
 */
const password = ref('')

/**
 * What is wrong with the password that someone has sent.
 */
const error = ref(useRoute().query.sent === undefined ? undefined : 'Wähle ein längeres Passwort.')

/**
 * Says what to write instead of letters that this app does not take.
 *
 * @param text - Password in the field.
 * @returns The sentence, or an empty text.
 */
function findProblem(text: string): string {
  return /(?![a-z])\p{L}/iu.test(text)
    ? 'Bei Buchstaben gehen nur A bis Z. Schreib ä, ö, ü und ß als ae, oe, ue und ss.'
    : ''
}

/**
 * Suggests a password.
 *
 * @returns The password.
 */
function suggest(): string {
  return WORDS.join(' ')
}
</script>

<template>
  <form class="form" action="/form" novalidate>
    <DbfPasswordField
      id="password"
      v-model="password"
      label="Neues Passwort"
      as-page-title
      autocomplete="new-password"
      :rules="RULES"
      :problem="findProblem"
      :suggest
      :error
      name="password"
    />
    <div class="actions"><DbfButton type="submit">Passwort speichern</DbfButton></div>
  </form>
</template>
