<script setup lang="ts">
/**
 * Second question before somebody lends a device. Whoever opens its page first is led to the other question.
 */
import { writeDate } from '../../../dates/dates.ts'
import { useSuccess } from '../../../forms/use-success.ts'
import { findCardError } from '../../../loans/loans.ts'
import { useLoans } from '../../../loans/use-loans.ts'

definePageMeta({ layout: 'small-app' })

/**
 * What people have answered so far, and what enters the loan.
 */
const { answers, enter } = useLoans()

/**
 * What the list says afterwards.
 */
const success = useSuccess()

/**
 * What is wrong with the answer.
 */
const error = ref('')

useHead({
  title: () => `${error.value ? 'Fehler: ' : ''}Schritt 2 von 2: Welche Nummer hat der Ausweis?`,
})

/**
 * Enters the loan if the number is right.
 */
function finish(): void {
  error.value = findCardError(answers.value.card)
  if (error.value) return
  const { device, deadline } = enter()
  success.value = {
    words: 'Ausleihe eingetragen',
    sentence: 'Die Ausleihe ist eingetragen.',
    details: `${device}, zurück bis ${writeDate(deadline)}`,
  }
  void navigateTo('/leihregal', { replace: true })
}

onMounted(() => {
  if (!answers.value.device) void navigateTo('/leihregal/neu', { replace: true })
})
</script>

<template>
  <form class="form" method="post" novalidate @submit.prevent="finish">
    <DbfErrorSummary
      title="Die Ausleihe ist noch nicht eingetragen."
      :errors="error ? { ausweis: error } : {}"
    />
    <p class="kicker">Schritt 2 von 2</p>
    <DbfTextField
      id="ausweis"
      v-model="answers.card"
      label="Welche Nummer hat der Ausweis?"
      hint="Sie steht auf der Rückseite, zum Beispiel 1042."
      as-page-title
      :error
      name="ausweis"
      inputmode="numeric"
      autocomplete="off"
      :size="8"
    />
    <div class="actions">
      <NuxtLink class="button-secondary button-backward" to="/leihregal/neu">
        <span class="icon icon-back" aria-hidden="true"></span>Zurück
      </NuxtLink>
      <DbfButton type="submit">Ausleihe eintragen</DbfButton>
    </div>
  </form>
</template>
