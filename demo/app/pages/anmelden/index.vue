<script setup lang="ts">
/**
 * First step to sign in: the name of the account and the password.
 */
import { hasErrors, type AnswerErrors } from '../../forms/answer-errors.ts'
import FormHelp from '../../forms/FormHelp.vue'

definePageMeta({ title: 'Anmelden', isSignedOut: true })

/**
 * Name of the account.
 */
const email = ref('')

/**
 * Password.
 */
const password = ref('')

/**
 * Errors when people last sent the form.
 */
const errors = ref<AnswerErrors>({})

useHead({ title: () => `${hasErrors(errors.value) ? 'Fehler: ' : ''}Anmelden` })

/**
 * Goes on to the code. The demo takes every password.
 */
function goOn(): void {
  errors.value = {
    ...(!email.value.includes('@') && {
      email: 'Gib deine E-Mail-Adresse ein, etwa kim@example.org.',
    }),
    ...(!password.value && { passwort: 'Gib dein Passwort ein.' }),
  }
  if (!hasErrors(errors.value)) void navigateTo('/anmelden/code')
}
</script>

<template>
  <div class="app-head"><h1>Anmelden</h1></div>
  <p>In dieser Demo passt jedes Passwort. Nimm keins, das du wirklich benutzt.</p>
  <form class="form" method="post" novalidate @submit.prevent="goOn">
    <DbfErrorSummary title="Du bist noch nicht angemeldet." :errors />
    <DbfTextField
      id="email"
      v-model="email"
      label="E-Mail-Adresse"
      :error="errors.email"
      inputmode="email"
      autocomplete="username"
      autocapitalize="none"
      :spellcheck="false"
      name="email"
    />
    <DbfPasswordField
      id="passwort"
      v-model="password"
      label="Passwort"
      :error="errors.passwort"
      autocomplete="current-password"
      name="passwort"
    />
    <div class="actions"><DbfButton type="submit">Weiter</DbfButton></div>
  </form>
  <FormHelp />
</template>
