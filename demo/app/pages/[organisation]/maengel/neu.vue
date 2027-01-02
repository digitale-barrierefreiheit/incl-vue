<script setup lang="ts">
/**
 * Form with which people enter a defect.
 */
import { findDefectErrors } from '../../../defects/answers.ts'
import { CRITERIA, FREQUENT_CRITERIA } from '../../../defects/criteria.ts'
import { useDefects } from '../../../defects/use-defects.ts'
import { hasErrors, type AnswerErrors } from '../../../forms/answer-errors.ts'
import FormHelp from '../../../forms/FormHelp.vue'
import { LASTS_UNTIL_RELOAD, useSuccess } from '../../../forms/use-success.ts'
import { useAddressQuery } from '../../../frame/use-address-query.ts'
import { useInspections } from '../../../inspections/use-inspections.ts'
import { useOrganisationAddress } from '../../../organisations/use-organisation-address.ts'
import { waitForServer } from '../../../waiting/wait-for-server.ts'

definePageMeta({ title: 'Mangel eintragen' })

/**
 * Most characters that describe the problem.
 */
const LONGEST_PROBLEM = 500

/**
 * Address of the list of defects.
 */
const list = `${useOrganisationAddress().value}/maengel`

/**
 * All inspections.
 */
const { inspections } = useInspections()

/**
 * Way to add a defect.
 */
const { add } = useDefects()

/**
 * What the page of the defect says afterwards.
 */
const success = useSuccess()

/**
 * Inspection in the address, from whose page people come.
 */
const comingFrom = useAddressQuery('pruefung')

/**
 * What people have answered so far.
 */
const answers = reactive({
  inspection: '',
  name: '',
  criterion: '',
  severity: '',
  problem: '',
  remedy: '',
})

/**
 * Errors when they last sent the form.
 */
const errors = ref<AnswerErrors>({})

/**
 * Whether the answers are on their way.
 */
const isSending = ref(false)

useHead({ title: () => `${hasErrors(errors.value) ? 'Fehler: ' : ''}Mangel eintragen` })

watch(
  comingFrom,
  ([slug]) => {
    answers.inspection ||= slug ?? ''
  },
  { immediate: true },
)

/**
 * Adds the defect if all answers are right, and opens its page.
 */
async function send(): Promise<void> {
  errors.value = findDefectErrors(answers)
  if (hasErrors(errors.value)) return
  isSending.value = true
  await waitForServer()
  const { slug } = add(answers)
  success.value = {
    words: 'Mangel eingetragen',
    sentence: 'Der Mangel ist eingetragen.',
    details: LASTS_UNTIL_RELOAD,
  }
  await navigateTo(`${list}/${slug}`)
}
</script>

<template>
  <div class="app-head"><h1>Mangel eintragen</h1></div>
  <form class="form" method="post" novalidate @submit.prevent="send">
    <DbfErrorSummary title="Der Mangel ist noch nicht eingetragen." :errors />
    <DbfRadioGroup
      id="pruefung"
      v-model="answers.inspection"
      legend="Prüfung"
      :error="errors.pruefung"
      name="pruefung"
    >
      <DbfRadioButton v-for="{ slug, name } in inspections" :key="slug" :value="slug">
        {{ name }}
      </DbfRadioButton>
    </DbfRadioGroup>
    <DbfTextField
      id="name"
      v-model="answers.name"
      label="Mangel in wenigen Worten"
      hint="Zum Beispiel „Suchfeld ohne Beschriftung“"
      :error="errors.name"
      name="name"
      autocomplete="off"
    />
    <DbfSelectionList
      id="kriterium"
      v-model="answers.criterion"
      legend="Erfolgskriterium"
      hint="Wähle das Kriterium aus, das nicht erfüllt ist."
      :nouns="{ one: 'Kriterium', many: 'Kriterien' }"
      :options="CRITERIA"
      :first="FREQUENT_CRITERIA.length"
      first-title="Oft nicht erfüllt"
      single
      :error="errors.kriterium"
      name="kriterium"
    />
    <DbfRadioGroup
      id="schwere"
      v-model="answers.severity"
      legend="Schwere"
      :error="errors.schwere"
      name="schwere"
    >
      <DbfRadioButton value="Hoch" hint="Manche Menschen kommen hier nicht weiter.">
        Hoch
      </DbfRadioButton>
      <DbfRadioButton value="Mittel" hint="Es geht, aber nur mit Umwegen.">Mittel</DbfRadioButton>
      <DbfRadioButton value="Niedrig" hint="Es stört, hält aber niemanden auf.">
        Niedrig
      </DbfRadioButton>
    </DbfRadioGroup>
    <DbfTextArea
      id="problem"
      v-model="answers.problem"
      label="Problem"
      hint="Was geht nicht, und für wen?"
      :error="errors.problem"
      :limit="LONGEST_PROBLEM"
      name="problem"
    />
    <DbfTextArea
      v-model="answers.remedy"
      label="Was hilft"
      hint="Zum Beispiel „Setz ein sichtbares Wort über das Feld.“"
      optional
      :rows="3"
      name="hilfe"
    />
    <div class="actions">
      <DbfButton type="submit" :loading="isSending" loading-label="Der Mangel wird eingetragen.">
        Mangel eintragen
      </DbfButton>
    </div>
  </form>
  <FormHelp />
</template>
