<script setup lang="ts">
/**
 * Everything that is fixed about an inspection, in the order in which people need it.
 */
import { writeDate } from '../dates/dates.ts'
import { type Inspection } from './inspections.ts'
import InspectionState from './InspectionState.vue'

const { inspection } = defineProps<{
  /** The inspection. */
  inspection: Inspection
}>()
</script>

<template>
  <DbfDescriptionList columns>
    <DbfDescription name="Stand"><InspectionState :inspection /></DbfDescription>
    <DbfDescription name="Frist">{{ writeDate(inspection.deadline) }}</DbfDescription>
    <DbfDescription name="Person">
      {{ inspection.person ?? 'Steht noch nicht fest' }}
    </DbfDescription>
    <DbfDescription name="Art">{{ inspection.kind }}</DbfDescription>
    <DbfDescription v-if="inspection.address" name="Adresse im Internet">
      {{ inspection.address }}
    </DbfDescription>
    <DbfDescription name="Anforderungen">
      WCAG&nbsp;2.2, Stufe&nbsp;{{ inspection.level }}
    </DbfDescription>
    <DbfDescription name="Seiten und Abläufe">
      <template v-for="(part, index) in inspection.scope" :key="part">
        <br v-if="index > 0" />{{ part }}
      </template>
    </DbfDescription>
  </DbfDescriptionList>
</template>
