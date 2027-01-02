<script setup lang="ts">
/**
 * Button that makes a report about an inspection, with a bar that shows how far it is.
 */
import { useDefects } from '../defects/use-defects.ts'
import type { Inspection } from '../inspections/inspections.ts'
import { useOrganisationAddress } from '../organisations/use-organisation-address.ts'
import { makeReport, type Report } from './reports.ts'
import { useReports } from './use-reports.ts'

const { inspection } = defineProps<{
  /** Inspection that the report is about. */
  inspection: Inspection
}>()

/**
 * Time in milliseconds that one page of the report takes.
 */
const PAGE_TIME = 150

/**
 * Pages that every report has, whatever it is about.
 */
const USUAL_PAGES = 12

/**
 * Address of the organisation.
 */
const home = useOrganisationAddress()

/**
 * All defects.
 */
const { defects } = useDefects()

/**
 * All reports.
 */
const { reports, add } = useReports()

/**
 * How many defects of this inspection are open.
 */
const defectCount = computed(
  () => defects.value.filter((one) => one.inspection === inspection.slug).length,
)

/**
 * How many pages the report gets: one more for every defect.
 */
const pages = computed(() => USUAL_PAGES + defectCount.value)

/**
 * How many pages are ready.
 */
const readyPages = ref(0)

/**
 * Whether the report is being made.
 */
const isRunning = ref(false)

/**
 * The report, once it is ready.
 */
const report = ref<Report>()

/**
 * Timer that finishes the next page.
 */
let timer: ReturnType<typeof setInterval> | undefined

/**
 * Stops to make the report.
 */
function stop(): void {
  clearInterval(timer)
  isRunning.value = false
}

/**
 * Finishes the next page, and with the last one the report.
 */
function finishPage(): void {
  readyPages.value += 1
  if (readyPages.value < pages.value) return
  stop()
  const takenSlugs = reports.value.map(({ slug }) => slug)
  report.value = makeReport(inspection, defectCount.value, takenSlugs)
  add(report.value)
}

/**
 * Begins to make the report.
 */
function start(): void {
  readyPages.value = 0
  isRunning.value = true
  timer = setInterval(finishPage, PAGE_TIME)
}

onBeforeUnmount(stop)
</script>

<template>
  <DbfProgress
    :running="isRunning"
    label="Der Bericht wird erstellt"
    :value="readyPages"
    :max="pages"
    :value-text="`${readyPages} von ${pages} Seiten`"
    done-label="Der Bericht ist fertig."
    cancellable
    @cancel="stop"
  >
    <p v-if="report">
      <DbfLink :to="`${home}/berichte/${report.slug}`">{{ report.name }}</DbfLink>
    </p>
    <div v-else class="actions">
      <DbfButton variant="secondary" direction="none" @click="start">Bericht erstellen</DbfButton>
    </div>
  </DbfProgress>
</template>
