<script setup lang="ts">
/**
 * Report about an inspection, whose summary people write in an editor.
 */
import { writeDate } from '../../../dates/dates.ts'
import { requireEntry } from '../../../frame/require-entry.ts'
import { hasErrors, type AnswerErrors } from '../../../forms/answer-errors.ts'
import { useInspections } from '../../../inspections/use-inspections.ts'
import { useOrganisationAddress } from '../../../organisations/use-organisation-address.ts'
import { useReports } from '../../../reports/use-reports.ts'

/**
 * Address of the organisation.
 */
const home = useOrganisationAddress().value

/**
 * All reports.
 */
const { current, saveSummary } = useReports()

/**
 * The report.
 */
const report = requireEntry(current.value)

/**
 * Inspection that it is about.
 */
const inspection = useInspections().inspections.value.find((one) => one.slug === report.inspection)!

/**
 * Summary in the editor.
 */
const summary = ref(report.summary)

/**
 * Errors when people last saved the summary.
 */
const errors = ref<AnswerErrors>({})

/**
 * Whether people have just saved it.
 */
const isSaved = ref(false)

useHead({ title: () => `${hasErrors(errors.value) ? 'Fehler: ' : ''}${report.name}` })

/**
 * Prints the report.
 */
function print(): void {
  window.print()
}

/**
 * Saves the summary if there is one.
 */
function save(): void {
  errors.value = summary.value ? {} : { zusammenfassung: 'Schreib eine Zusammenfassung.' }
  isSaved.value = !hasErrors(errors.value)
  if (isSaved.value) saveSummary(report.slug, summary.value)
}
</script>

<template>
  <div class="app-head">
    <h1>{{ report.name }}</h1>
    <DbfIconButton icon="print" label="Bericht drucken" variant="secondary" @click="print" />
  </div>
  <DbfDescriptionList columns>
    <DbfDescription name="Prüfung" only-link>
      <DbfLink :to="`${home}/pruefungen/${inspection.slug}`">{{ inspection.name }}</DbfLink>
    </DbfDescription>
    <DbfDescription name="Erstellt am">{{ writeDate(report.created) }}</DbfDescription>
    <DbfDescription name="Offene Mängel">{{ report.defectCount }}</DbfDescription>
  </DbfDescriptionList>
  <form class="form" method="post" novalidate @submit.prevent="save">
    <DbfErrorSummary title="Der Bericht ist nicht gespeichert." :errors />
    <DbfRichTextEditor
      id="zusammenfassung"
      v-model="summary"
      label="Zusammenfassung"
      hint="Für alle, die nicht den ganzen Bericht lesen."
      :error="errors.zusammenfassung"
      subheadings
      name="zusammenfassung"
    />
    <div class="actions">
      <DbfButton type="submit">Bericht speichern</DbfButton>
    </div>
    <DbfNotice
      v-model:open="isSaved"
      type="success"
      live="polite"
      title="Der Bericht ist gespeichert."
    >
      Alles in dieser Demo ist weg, sobald du die Seite neu lädst.
    </DbfNotice>
  </form>
</template>
