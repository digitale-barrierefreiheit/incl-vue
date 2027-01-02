<script setup lang="ts">
/**
 * Last page about a new inspection: who tests until when.
 */
import { hasErrors, type AnswerErrors } from '../../../../forms/answer-errors.ts'
import { LASTS_UNTIL_RELOAD, useSuccess } from '../../../../forms/use-success.ts'
import {
  findDeadlineErrors,
  NO_ANSWERS,
  NOBODY_YET,
  toInspection,
} from '../../../../inspections/answers.ts'
import StepForm from '../../../../inspections/StepForm.vue'
import { useAnswers } from '../../../../inspections/use-answers.ts'
import { useInspections } from '../../../../inspections/use-inspections.ts'
import { useOrganisationAddress } from '../../../../organisations/use-organisation-address.ts'

definePageMeta({ title: 'Wer bis wann prüft', isStep: true })

/**
 * Address of the list of inspections.
 */
const list = `${useOrganisationAddress().value}/pruefungen`

/**
 * All inspections.
 */
const { inspections, add } = useInspections()

/**
 * What the page of the inspection says afterwards.
 */
const success = useSuccess()

/**
 * What people have answered so far.
 */
const answers = useAnswers()

/**
 * Errors when they last wanted to go on.
 */
const errors = ref<AnswerErrors>({})

/**
 * Adds the inspection if all answers are right, and opens its page.
 */
function create(): void {
  errors.value = findDeadlineErrors(answers.value)
  if (hasErrors(errors.value)) return
  const takenSlugs = inspections.value.map(({ slug }) => slug)
  const inspection = toInspection(answers.value, takenSlugs)
  add(inspection)
  success.value = {
    words: 'Prüfung angelegt',
    sentence: 'Die Prüfung ist angelegt.',
    details: LASTS_UNTIL_RELOAD,
  }
  answers.value = { ...NO_ANSWERS }
  void navigateTo(`${list}/${inspection.slug}`)
}
</script>

<template>
  <StepForm :step="3" :errors :back="`${list}/neu/umfang`" @next="create">
    <DbfRadioGroup
      id="person"
      v-model="answers.person"
      legend="Person"
      :error="errors.person"
      name="person"
    >
      <DbfRadioButton value="Kim Beispiel">Kim Beispiel</DbfRadioButton>
      <DbfRadioButton value="Alex Muster">Alex Muster</DbfRadioButton>
      <DbfRadioButton :value="NOBODY_YET">Steht noch nicht fest</DbfRadioButton>
    </DbfRadioGroup>
    <DbfTextField
      id="frist"
      v-model="answers.deadline"
      label="Frist"
      hint="Zum Beispiel 30.4.2027"
      :error="errors.frist"
      name="frist"
      autocomplete="off"
      :size="10"
    />
  </StepForm>
</template>
