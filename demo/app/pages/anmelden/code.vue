<script setup lang="ts">
/**
 * Second step to sign in: a code from a message.
 */
import { hasErrors, type AnswerErrors } from '../../forms/answer-errors.ts'
import FormHelp from '../../forms/FormHelp.vue'
import { waitForServer } from '../../waiting/wait-for-server.ts'

definePageMeta({ title: 'Code eingeben', isSignedOut: true })

/**
 * Number of digits in a code.
 */
const DIGITS = 6

/**
 * What people have typed.
 */
const code = ref('')

/**
 * Errors when they last sent the form.
 */
const errors = ref<AnswerErrors>({})

/**
 * Whether the code is being checked.
 */
const isChecking = ref(false)

useHead({ title: () => `${hasErrors(errors.value) ? 'Fehler: ' : ''}Code eingeben` })

/**
 * Signs people in. The demo takes every code with six digits.
 */
async function signIn(): Promise<void> {
  const isComplete = code.value.replace(/\D/g, '').length === DIGITS
  errors.value = isComplete ? {} : { code: `Gib alle ${DIGITS} Ziffern ein.` }
  if (!isComplete) return
  isChecking.value = true
  await waitForServer()
  await navigateTo('/buecherei')
}
</script>

<template>
  <form class="form" method="post" novalidate @submit.prevent="signIn">
    <DbfErrorSummary title="Du bist noch nicht angemeldet." :errors />
    <DbfCodeField
      id="code"
      v-model="code"
      label="Code aus der SMS"
      :hint="`In dieser Demo passt jeder Code mit ${DIGITS} Ziffern.`"
      :error="errors.code"
      as-page-title
      :digits="DIGITS"
      :group-size="3"
      autocomplete="one-time-code"
      name="code"
    />
    <div class="actions">
      <NuxtLink class="button-secondary button-backward" to="/anmelden">
        <span class="icon icon-back" aria-hidden="true"></span>Zurück
      </NuxtLink>
      <DbfButton type="submit" :loading="isChecking" loading-label="Der Code wird geprüft.">
        Anmelden
      </DbfButton>
    </div>
  </form>
  <FormHelp />
</template>
