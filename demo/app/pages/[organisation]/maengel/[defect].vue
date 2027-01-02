<script setup lang="ts">
/**
 * Entry of a defect: what is wrong, what helps, and how people try out whether it is fixed.
 */
import { writeDate } from '../../../dates/dates.ts'
import { nameCriterion } from '../../../defects/criteria.ts'
import DeletionDialog from '../../../defects/DeletionDialog.vue'
import { SCREEN_READERS } from '../../../defects/screen-readers.ts'
import SeverityBadge from '../../../defects/SeverityBadge.vue'
import { useDefects } from '../../../defects/use-defects.ts'
import { requireEntry } from '../../../frame/require-entry.ts'
import SuccessNotice from '../../../forms/SuccessNotice.vue'
import { useSuccess } from '../../../forms/use-success.ts'
import { useInspections } from '../../../inspections/use-inspections.ts'
import { useOrganisationAddress } from '../../../organisations/use-organisation-address.ts'

/**
 * Address of the organisation.
 */
const home = useOrganisationAddress().value

/**
 * All defects and what people can do with them.
 */
const { current, isFixed, fix, reopen, remove } = useDefects()

/**
 * The defect.
 */
const defect = requireEntry(current.value)

/**
 * Address by which the app knows the defect.
 */
const { slug } = defect

/**
 * Inspection that has found it.
 */
const inspection = useInspections().inspections.value.find((one) => one.slug === defect.inspection)!

/**
 * What the list says after somebody has deleted the defect.
 */
const success = useSuccess()

/**
 * Whether people have just said on this page that it is fixed.
 */
const isJustFixed = ref(false)

/**
 * Whether the question before the deletion is there.
 */
const isAsking = ref(false)

/**
 * Marks the defect as fixed.
 */
function markAsFixed(): void {
  fix([slug])
  isJustFixed.value = true
}

/**
 * Opens the defect again.
 */
function takeBack(): void {
  reopen([slug])
  isJustFixed.value = false
}

/**
 * Deletes the defect and goes back to the list.
 */
async function removeDefect(): Promise<void> {
  isAsking.value = false
  success.value = {
    words: 'Mangel gelöscht',
    sentence: `Der Mangel „${defect.name}“ ist gelöscht.`,
  }
  await navigateTo(`${home}/maengel`)
  remove([slug])
}
</script>

<template>
  <div class="app-head">
    <h1>{{ defect.name }}</h1>
  </div>
  <SuccessNotice />
  <DbfDescriptionList columns>
    <DbfDescription name="Stand">
      <DbfBadge v-if="isFixed(slug)" type="success" hide-separator>Behoben</DbfBadge>
      <template v-else>Offen</template>
    </DbfDescription>
    <DbfDescription name="Schwere"><SeverityBadge :severity="defect.severity" /></DbfDescription>
    <DbfDescription name="Erfolgskriterium">
      {{ nameCriterion(defect.criterion) }}
    </DbfDescription>
    <DbfDescription name="Prüfung" only-link>
      <DbfLink :to="`${home}/pruefungen/${inspection.slug}`">{{ inspection.name }}</DbfLink>
    </DbfDescription>
    <DbfDescription name="Eingetragen am">{{ writeDate(defect.found) }}</DbfDescription>
  </DbfDescriptionList>
  <h2>Problem</h2>
  <p>{{ defect.problem }}</p>
  <h2>Was hilft</h2>
  <p>{{ defect.remedy || 'Dazu hat noch niemand etwas geschrieben.' }}</p>
  <h2>Mit einem Screenreader prüfen</h2>
  <DbfTabs label="Dein Gerät" :heading-level="3">
    <DbfTab
      v-for="{ id, device, title, steps } in SCREEN_READERS"
      :id
      :key="id"
      :label="device"
      :title
    >
      <div class="prose">
        <ol>
          <li v-for="step in steps" :key="step">{{ step }}</li>
        </ol>
      </div>
    </DbfTab>
  </DbfTabs>
  <div class="actions">
    <DbfButton v-if="!isFixed(slug)" direction="none" @click="markAsFixed">
      Als behoben markieren
    </DbfButton>
    <DbfButton v-else variant="secondary" direction="none" @click="takeBack">
      Wieder öffnen
    </DbfButton>
    <DbfButton variant="quiet" direction="none" @click="isAsking = true">Mangel löschen</DbfButton>
  </div>
  <DbfNotice
    v-model:open="isJustFixed"
    type="success"
    live="polite"
    title="Der Mangel ist behoben."
  >
    Er steht nicht mehr in der Liste der offenen Mängel.
  </DbfNotice>
  <DeletionDialog v-model:open="isAsking" :count="1" @delete="removeDefect" />
</template>
