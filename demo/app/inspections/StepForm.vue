<script setup lang="ts">
/**
 * One of the three pages on which people answer the questions about a new inspection. Whoever opens a later one first is
 * led to the beginning.
 */
import { hasErrors, type AnswerErrors } from '../forms/answer-errors.ts'
import FormHelp from '../forms/FormHelp.vue'
import { useOrganisationAddress } from '../organisations/use-organisation-address.ts'
import { findSubjectErrors } from './answers.ts'
import { useAnswers } from './use-answers.ts'

const { step, errors, back } = defineProps<{
  /** Number of the page. */
  step: 1 | 2 | 3
  /** Errors in the answers of this page. */
  errors: AnswerErrors
  /** Address to which „Zurück“ leads. */
  back: string
}>()

const emit = defineEmits<{
  /** Somebody wants to go on. */
  next: []
}>()

defineSlots<{
  /** The questions. */
  default(): unknown
}>()

/**
 * This page, which knows its title.
 */
const { title } = useRoute().meta

/**
 * Address of the first page.
 */
const firstPage = `${useOrganisationAddress().value}/pruefungen/neu`

/**
 * What people have answered so far.
 */
const answers = useAnswers()

useHead({
  title: () => `${hasErrors(errors) ? 'Fehler: ' : ''}Schritt ${step} von 3: ${title}`,
})

onMounted(() => {
  if (step > 1 && hasErrors(findSubjectErrors(answers.value)))
    void navigateTo(firstPage, { replace: true })
})
</script>

<template>
  <form class="form" method="post" novalidate @submit.prevent="emit('next')">
    <DbfErrorSummary title="Die Prüfung ist noch nicht angelegt." :errors />
    <p class="kicker">Schritt {{ step }} von 3</p>
    <fieldset class="form-section">
      <legend class="form-section-title">
        <h1>{{ title }}</h1>
      </legend>
      <slot />
    </fieldset>
    <div class="actions">
      <NuxtLink class="button-secondary button-backward" :to="back">
        <span class="icon icon-back" aria-hidden="true"></span>Zurück
      </NuxtLink>
      <DbfButton v-if="step === 3" type="submit">Prüfung anlegen</DbfButton>
      <DbfButton v-else type="submit">
        Weiter
        <template #trailingIcon><span class="icon icon-forward"></span></template>
      </DbfButton>
    </div>
  </form>
  <FormHelp />
</template>
