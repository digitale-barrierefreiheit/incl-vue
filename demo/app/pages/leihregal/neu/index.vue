<script setup lang="ts">
/**
 * First question before somebody lends a device. It is the title of its page.
 */
import { countThere, DEVICES } from '../../../loans/loans.ts'
import { useLoans } from '../../../loans/use-loans.ts'

definePageMeta({ layout: 'small-app' })

/**
 * All loans, and what people have answered so far.
 */
const { loans, answers } = useLoans()

/**
 * What is wrong with the answer.
 */
const error = ref('')

useHead({
  title: () => `${error.value ? 'Fehler: ' : ''}Schritt 1 von 2: Welches Gerät verleihst du?`,
})

/**
 * Goes on to the next question if there is an answer.
 */
function goOn(): void {
  error.value = answers.value.device ? '' : 'Wähle ein Gerät aus.'
  if (!error.value) void navigateTo('/leihregal/neu/ausweis')
}
</script>

<template>
  <form class="form" method="post" novalidate @submit.prevent="goOn">
    <DbfErrorSummary
      title="Die Ausleihe ist noch nicht eingetragen."
      :errors="error ? { geraet: error } : {}"
    />
    <p class="kicker">Schritt 1 von 2</p>
    <DbfRadioGroup
      id="geraet"
      v-model="answers.device"
      legend="Welches Gerät verleihst du?"
      as-page-title
      :error
      name="geraet"
    >
      <DbfRadioButton
        v-for="device in DEVICES"
        :key="device.name"
        :value="device.name"
        :disabled="countThere(device, loans) < 1"
        :hint="countThere(device, loans) < 1 ? 'Alle sind ausgeliehen.' : undefined"
      >
        {{ device.name }}
      </DbfRadioButton>
    </DbfRadioGroup>
    <div class="actions">
      <NuxtLink class="button-secondary button-backward" to="/leihregal">
        <span class="icon icon-back" aria-hidden="true"></span>Zurück
      </NuxtLink>
      <DbfButton type="submit">
        Weiter
        <template #trailingIcon><span class="icon icon-forward"></span></template>
      </DbfButton>
    </div>
  </form>
</template>
