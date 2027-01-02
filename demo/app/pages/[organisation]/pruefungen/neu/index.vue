<script setup lang="ts">
/**
 * First page about a new inspection: what is tested.
 */
import { hasErrors, type AnswerErrors } from '../../../../forms/answer-errors.ts'
import { findSubjectErrors } from '../../../../inspections/answers.ts'
import StepForm from '../../../../inspections/StepForm.vue'
import { useAnswers } from '../../../../inspections/use-answers.ts'
import { useOrganisationAddress } from '../../../../organisations/use-organisation-address.ts'

definePageMeta({ title: 'Was geprüft wird', isStep: true })

/**
 * Address of the list of inspections.
 */
const list = `${useOrganisationAddress().value}/pruefungen`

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
  errors.value = findSubjectErrors(answers.value)
  if (!hasErrors(errors.value)) void navigateTo(`${list}/neu/umfang`)
}
</script>

<template>
  <StepForm :step="1" :errors :back="list" @next="goOn">
    <DbfTextField
      id="name"
      v-model="answers.name"
      label="Name der Prüfung"
      hint="So steht sie später in der Liste."
      :error="errors.name"
      name="name"
      autocomplete="off"
      :size="32"
    />
    <DbfRadioGroup id="art" v-model="answers.kind" legend="Art" :error="errors.art" name="art">
      <DbfRadioButton value="Website">Website</DbfRadioButton>
      <DbfRadioButton value="App">App</DbfRadioButton>
      <DbfRadioButton value="Dokument">Dokument, zum Beispiel ein PDF</DbfRadioButton>
    </DbfRadioGroup>
    <DbfTextField
      v-model="answers.address"
      label="Adresse im Internet"
      hint="Zum Beispiel www.example.org"
      optional
      name="adresse"
      inputmode="url"
      autocapitalize="none"
      :spellcheck="false"
    />
  </StepForm>
</template>
