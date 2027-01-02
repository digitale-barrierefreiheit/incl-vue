<script setup lang="ts">
/**
 * Form with which Kim changes the password.
 */
import { findPasswordError, PASSWORD_RULES, suggestPassword } from '../../account/password.ts'
import { hasErrors, type AnswerErrors } from '../../forms/answer-errors.ts'
import FormHelp from '../../forms/FormHelp.vue'

definePageMeta({ title: 'Passwort ändern' })

/**
 * Password until now.
 */
const currentPassword = ref('')

/**
 * New password.
 */
const newPassword = ref('')

/**
 * Errors when Kim last sent the form.
 */
const errors = ref<AnswerErrors>({})

/**
 * Whether the new password is saved.
 */
const isSaved = ref(false)

useHead({ title: () => `${hasErrors(errors.value) ? 'Fehler: ' : ''}Passwort ändern` })

/**
 * Checks both passwords and saves the new one, which the demo only says.
 */
function save(): void {
  const newError = findPasswordError(newPassword.value)
  errors.value = {
    ...(!currentPassword.value && { bisher: 'Gib dein bisheriges Passwort ein.' }),
    ...(newError && { neu: newError }),
  }
  isSaved.value = !hasErrors(errors.value)
  if (isSaved.value) currentPassword.value = newPassword.value = ''
}
</script>

<template>
  <div class="app-head"><h1>Passwort ändern</h1></div>
  <p>In dieser Demo passt jedes Passwort. Nimm keins, das du wirklich benutzt.</p>
  <form class="form" method="post" novalidate @submit.prevent="save">
    <DbfErrorSummary title="Das Passwort ist noch nicht geändert." :errors />
    <DbfPasswordField
      id="bisher"
      v-model="currentPassword"
      label="Bisheriges Passwort"
      :error="errors.bisher"
      autocomplete="current-password"
      name="bisher"
    />
    <DbfPasswordField
      id="neu"
      v-model="newPassword"
      label="Neues Passwort"
      :error="errors.neu"
      autocomplete="new-password"
      :rules="PASSWORD_RULES"
      :suggest="suggestPassword"
      name="neu"
    />
    <div class="actions"><DbfButton type="submit">Passwort ändern</DbfButton></div>
    <DbfNotice
      v-model:open="isSaved"
      type="success"
      live="polite"
      title="Dein Passwort ist geändert."
    >
      Melde dich ab jetzt damit an.
    </DbfNotice>
  </form>
  <FormHelp />
</template>
