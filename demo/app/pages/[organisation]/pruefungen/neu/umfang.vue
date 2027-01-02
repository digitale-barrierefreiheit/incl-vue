<script setup lang="ts">
/**
 * Second page about a new inspection: how much is tested.
 */
import { hasErrors, type AnswerErrors } from '../../../../forms/answer-errors.ts'
import { findScopeErrors } from '../../../../inspections/answers.ts'
import StepForm from '../../../../inspections/StepForm.vue'
import { useAnswers } from '../../../../inspections/use-answers.ts'
import { useOrganisationAddress } from '../../../../organisations/use-organisation-address.ts'

definePageMeta({ title: 'Wie viel geprüft wird', isStep: true })

/**
 * Address of the form.
 */
const form = `${useOrganisationAddress().value}/pruefungen/neu`

/**
 * What people have answered so far.
 */
const answers = useAnswers()

/**
 * Errors when they last went on.
 */
const errors = ref<AnswerErrors>({})

/**
 * Goes on to the next page if all answers are right.
 */
function goOn(): void {
  errors.value = findScopeErrors(answers.value)
  if (!hasErrors(errors.value)) void navigateTo(`${form}/frist`)
}
</script>

<template>
  <StepForm :step="2" :errors :back="form" @next="goOn">
    <DbfRadioGroup
      id="anforderungen"
      v-model="answers.level"
      legend="Anforderungen"
      :error="errors.anforderungen"
      name="anforderungen"
    >
      <DbfRadioButton value="AA">WCAG&nbsp;2.2, Stufe&nbsp;AA</DbfRadioButton>
      <DbfRadioButton value="AAA">WCAG&nbsp;2.2, Stufe&nbsp;AAA</DbfRadioButton>
    </DbfRadioGroup>
    <DbfTextArea
      id="umfang"
      v-model="answers.scope"
      label="Seiten und Abläufe"
      hint="Je Zeile eine Seite oder ein Ablauf, zum Beispiel „Startseite“ oder „Kind anmelden“."
      :error="errors.umfang"
      name="umfang"
    />
  </StepForm>
</template>
