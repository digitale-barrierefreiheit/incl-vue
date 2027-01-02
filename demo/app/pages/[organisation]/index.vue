<script setup lang="ts">
/**
 * Overview of an organisation: what is overdue, what comes next, and how many defects are fixed.
 */
import { writeDate } from '../../dates/dates.ts'
import { useDefects } from '../../defects/use-defects.ts'
import { findUpcoming, isOverdue } from '../../inspections/inspections.ts'
import { useInspections } from '../../inspections/use-inspections.ts'
import { useOrganisationAddress } from '../../organisations/use-organisation-address.ts'

definePageMeta({ title: 'Übersicht' })

/**
 * Address of the organisation.
 */
const home = useOrganisationAddress()

/**
 * All inspections.
 */
const { inspections } = useInspections()

/**
 * All defects.
 */
const { defects, fixedCount } = useDefects()

/**
 * Inspections whose deadlines have passed.
 */
const overdue = computed(() => inspections.value.filter(isOverdue))

/**
 * Inspections whose deadlines come next.
 */
const upcoming = computed(() => findUpcoming(inspections.value))

/**
 * How many defects anyone has ever found.
 */
const foundCount = computed(() => defects.value.length + fixedCount.value)
</script>

<template>
  <div class="app-head"><h1>Übersicht</h1></div>
  <DbfNotice
    v-for="{ slug, name, deadline } in overdue"
    :key="slug"
    type="warning"
    :heading-level="2"
    title="Eine Prüfung ist überfällig."
  >
    <p>
      „<DbfLink :to="`${home}/pruefungen/${slug}`">{{ name }}</DbfLink
      >“ sollte am {{ writeDate(deadline) }} fertig sein.
    </p>
  </DbfNotice>
  <template v-if="upcoming.length > 0">
    <h2>Nächste Fristen</h2>
    <DbfCollection type="date">
      <DbfCollectionItem
        v-for="{ slug, name, person, deadline } in upcoming"
        :key="slug"
        :to="`${home}/pruefungen/${slug}`"
        :heading-level="3"
        :date="deadline"
      >
        <template #title>{{ name }}</template>
        <p>{{ person ? `${person} prüft.` : 'Noch steht nicht fest, wer prüft.' }}</p>
      </DbfCollectionItem>
    </DbfCollection>
  </template>
  <p v-else>Hier stehen einmal die nächsten Fristen. Noch gibt es keine Prüfung.</p>
  <template v-if="foundCount > 0">
    <h2>Mängel</h2>
    <DbfGoal :reached="fixedCount" :target="foundCount" ring>
      <template #value>{{ fixedCount }}</template>
      von {{ foundCount }} Mängeln sind behoben
    </DbfGoal>
    <p>
      <DbfLink :to="`${home}/maengel`">Alle offenen Mängel</DbfLink>
    </p>
  </template>
</template>
